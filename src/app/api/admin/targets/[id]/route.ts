import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin(req);
    const id = params.id;
    const body = await req.json();
    const { targetValue, effectiveTo } = body;
    const timestamp = new Date().toISOString();

    const beforeResult = await db.execute({ sql: `SELECT * FROM targets WHERE id = ?`, args: [id] });
    if (beforeResult.rows.length === 0) {
      return NextResponse.json({ error: 'Target not found' }, { status: 404 });
    }
    const beforeJson = JSON.stringify(beforeResult.rows[0]);

    let sql = `UPDATE targets SET updated_at = ?`;
    const args: any[] = [timestamp];

    if (targetValue !== undefined) { sql += `, target_value = ?`; args.push(targetValue); }
    if (effectiveTo !== undefined) { sql += `, effective_to = ?`; args.push(effectiveTo); }

    sql += ` WHERE id = ?`;
    args.push(id);

    await db.execute({ sql, args });

    const afterResult = await db.execute({ sql: `SELECT * FROM targets WHERE id = ?`, args: [id] });
    const afterJson = JSON.stringify(afterResult.rows[0]);
    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';

    await createAuditLog({
      actorId: session.userId,
      action: 'UPDATE',
      entityType: 'TARGET',
      entityId: id,
      beforeJson,
      afterJson,
      ipAddress
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}