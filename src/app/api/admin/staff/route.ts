import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { createAuditLog } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const search = req.nextUrl.searchParams.get('search')?.trim() || '';
    const requestedPage = Number.parseInt(req.nextUrl.searchParams.get('page') || '1', 10);
    const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
    const requestedLimit = Number.parseInt(req.nextUrl.searchParams.get('limit') || '10', 10);
    const pageSize = Number.isFinite(requestedLimit) ? Math.min(500, Math.max(1, requestedLimit)) : 10;
    const storeId = req.nextUrl.searchParams.get('storeId');
    const filters: string[] = [];
    const filterArgs: string[] = [];
    if (search) {
      filters.push('(u.employee_id LIKE ? OR u.name LIKE ?)');
      filterArgs.push(`%${search}%`, `%${search}%`);
    }
    if (storeId) {
      filters.push('u.store_id = ?');
      filterArgs.push(storeId);
    }
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const sql = `
      SELECT u.id, u.employee_id AS employeeId, u.name, u.role,
             CASE WHEN u.status = 'ACTIVE' THEN 1 ELSE 0 END AS isActive,
             u.store_id AS storeId, s.name AS storeName
      FROM users u
      LEFT JOIN stores s ON u.store_id = s.id
      ${where}
      ORDER BY u.name ASC
      LIMIT ? OFFSET ?
    `;
    const [result, countResult] = await Promise.all([
      db.execute({ sql, args: [...filterArgs, pageSize, (page - 1) * pageSize] }),
      db.execute({
        sql: `SELECT COUNT(*) AS total FROM users u ${where}`,
        args: filterArgs,
      }),
    ]);
    return NextResponse.json({
      entries: result.rows,
      total: Number(countResult.rows[0]?.total || 0),
      pageSize,
    }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch staff accounts:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin(req);
    const body = await req.json();
    const { employeeId, name, role, storeId, password } = body;

    if (!employeeId || !name || !role || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const normalizedStoreId = storeId ? String(storeId).trim() : null;
    if (role === 'STAFF' && !normalizedStoreId) {
      return NextResponse.json({ error: 'Select a store for this staff account.' }, { status: 400 });
    }
    if (normalizedStoreId) {
      const storeResult = await db.execute({
        sql: "SELECT id FROM stores WHERE id = ? AND status = 'ACTIVE'",
        args: [normalizedStoreId],
      });
      if (storeResult.rows.length === 0) {
        return NextResponse.json({ error: 'The selected store is unavailable. Refresh the store list and try again.' }, { status: 400 });
      }
    }

    const passwordHash = await hashPassword(password);
    const timestamp = new Date().toISOString();

    const sql = `
      INSERT INTO users (employee_id, name, password_hash, role, store_id, status, must_change_password, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'ACTIVE', 1, ?, ?)
    `;
    const result = await db.execute({
      sql,
      args: [employeeId.trim(), name.trim(), passwordHash, role, normalizedStoreId, timestamp, timestamp]
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    try {
      await createAuditLog({
        actorId: session.userId,
        action: 'CREATE',
        entityType: 'USER',
        entityId: result.lastInsertRowid!.toString(),
        afterJson: { employeeId, name, role, storeId: normalizedStoreId },
        ipAddress
      });
    } catch (error) {
      console.error('Staff account created, but audit logging failed:', error);
    }

    return NextResponse.json({ success: true, id: result.lastInsertRowid }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('UNIQUE constraint failed: users.employee_id')) {
      return NextResponse.json({ error: 'A staff account with this employee ID already exists.' }, { status: 409 });
    }
    console.error('Failed to create staff account:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}