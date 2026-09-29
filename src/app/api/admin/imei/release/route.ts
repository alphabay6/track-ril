import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin(req);
    const body = await req.json();
    const { imei, reason } = body;

    if (!imei) {
      return NextResponse.json({ error: 'IMEI is required' }, { status: 400 });
    }

    const timestamp = new Date().toISOString();
    
    const imeiResult = await db.execute({ sql: `SELECT * FROM imei_registry WHERE imei = ?`, args: [imei] });
    if (imeiResult.rows.length === 0) {
      return NextResponse.json({ error: 'IMEI not found in registry' }, { status: 404 });
    }

    await db.execute({
      sql: `UPDATE imei_registry SET status = 'RELEASED', released_by = ?, released_at = ?, release_reason = ? WHERE imei = ?`,
      args: [session.userId, timestamp, reason || 'Admin manual release', imei]
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'UPDATE',
      entityType: 'IMEI',
      entityId: imei,
      imei,
      reason,
      ipAddress
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}