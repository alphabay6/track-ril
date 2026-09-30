import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const storeId = req.nextUrl.searchParams.get('storeId');
    const sql = `
      SELECT t.id, t.user_id AS userId, u.name AS staffName, u.employee_id AS employeeId,
             u.store_id AS storeId, s.name AS storeName, t.period_type AS periodType,
             t.target_type AS targetType, t.target_value AS targetValue,
             t.effective_from AS effectiveFrom, t.effective_to AS effectiveTo
      FROM targets t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN stores s ON u.store_id = s.id
      ${storeId ? 'WHERE u.store_id = ?' : ''}
      ORDER BY t.created_at DESC
    `;
    const result = await db.execute({ sql, args: storeId ? [storeId] : [] });
    return NextResponse.json({ targets: result.rows }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin(req);
    const body = await req.json();
    const { userId, periodType, targetType, targetValue, effectiveFrom, effectiveTo } = body;
    if (!userId || !periodType || !targetType || !Number.isFinite(targetValue) || !effectiveFrom) {
      return NextResponse.json({ error: 'Staff, period, target type, value, and start date are required.' }, { status: 400 });
    }
    if (targetType !== 'VALUE' && !Number.isInteger(targetValue)) {
      return NextResponse.json({ error: 'Count targets must be whole numbers.' }, { status: 400 });
    }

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
      afterJson: body,
      ipAddress
    });

    return NextResponse.json({ success: true, id: result.lastInsertRowid }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}