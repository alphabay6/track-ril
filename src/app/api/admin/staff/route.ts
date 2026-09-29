import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { createAuditLog } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const sql = `
      SELECT u.id, u.employee_id, u.name, u.role, u.status, u.store_id, s.name as store_name
      FROM users u
      LEFT JOIN stores s ON u.store_id = s.id
      ORDER BY u.name ASC
    `;
    const result = await db.execute(sql);
    return NextResponse.json(result.rows, { status: 200 });
  } catch (error) {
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

    const passwordHash = await hashPassword(password);
    const timestamp = new Date().toISOString();

    const sql = `
      INSERT INTO users (employee_id, name, password_hash, role, store_id, status, must_change_password, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'ACTIVE', 1, ?, ?)
    `;
    const result = await db.execute({
      sql,
      args: [employeeId, name, passwordHash, role, storeId || null, timestamp, timestamp]
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'CREATE',
      entityType: 'USER',
      entityId: result.lastInsertRowid!.toString(),
      afterJson: JSON.stringify({ employeeId, name, role, storeId }),
      ipAddress
    });

    return NextResponse.json({ success: true, id: result.lastInsertRowid }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}