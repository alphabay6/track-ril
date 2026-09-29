import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const sql = `
      SELECT t.*, u.name as user_name, u.employee_id 
      FROM targets t
      JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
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
    const { userId, periodType, targetType, targetValue, effectiveFrom, effectiveTo } = body;

    const timestamp = new Date().toISOString();
    const sql = `
      INSERT INTO targets (user_id, period_type, target_type, target_value, effective_from, effective_to, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await db.execute({
      sql,
      args: [userId, periodType, targetType, targetValue, effectiveFrom, effectiveTo || null, timestamp, timestamp]
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'CREATE',
      entityType: 'TARGET',
      entityId: result.lastInsertRowid!.toString(),
      afterJson: JSON.stringify(body),
      ipAddress
    });

    return NextResponse.json({ success: true, id: result.lastInsertRowid }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}