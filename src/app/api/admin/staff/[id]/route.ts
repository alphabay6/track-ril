import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin(req);
    const id = params.id;
    const body = await req.json();
    const { name, storeId, status, isActive, role } = body;
    const normalizedStoreId = storeId === undefined ? undefined : storeId ? String(storeId).trim() : null;
    const normalizedStatus = status ?? (isActive === undefined ? undefined : isActive ? 'ACTIVE' : 'INACTIVE');
    const timestamp = new Date().toISOString();

    const beforeResult = await db.execute({ sql: `SELECT * FROM users WHERE id = ?`, args: [id] });
    if (beforeResult.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const beforeJson = beforeResult.rows[0];

    let sql = `UPDATE users SET updated_at = ?`;
    const args: any[] = [timestamp];

    if (name !== undefined) { sql += `, name = ?`; args.push(name); }
    if (normalizedStoreId !== undefined) { sql += `, store_id = ?`; args.push(normalizedStoreId); }
    if (normalizedStatus !== undefined) { sql += `, status = ?`; args.push(normalizedStatus); }
    if (role !== undefined) { sql += `, role = ?`; args.push(role); }

    sql += ` WHERE id = ?`;
    args.push(id);

    await db.execute({ sql, args });

    const afterResult = await db.execute({ sql: `SELECT * FROM users WHERE id = ?`, args: [id] });
    const afterJson = afterResult.rows[0];
    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';

    try {
      await createAuditLog({
        actorId: session.userId,
        action: 'UPDATE',
        entityType: 'USER',
        entityId: id,
        beforeJson,
        afterJson,
        ipAddress
      });
    } catch (error) {
      console.error('Staff account updated, but audit logging failed:', error);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}