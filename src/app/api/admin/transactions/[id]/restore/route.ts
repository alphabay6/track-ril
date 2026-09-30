import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin(req);
    const transactionId = params.id;

    const saleResult = await db.execute({ sql: `SELECT * FROM sales_entries WHERE transaction_id = ?`, args: [transactionId] });
    if (saleResult.rows.length === 0) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }
    const sale = saleResult.rows[0];
    const timestamp = new Date().toISOString();

    const batchStatements = [
      {
        sql: `UPDATE sales_entries SET status = 'ACTIVE', updated_at = ? WHERE transaction_id = ?`,
        args: [timestamp, transactionId]
      }
    ];

    if (typeof sale.imei === 'string' && sale.imei && sale.has_phone && !sale.manual_imei) {
      const imeiResult = await db.execute({ sql: `SELECT status FROM imei_registry WHERE imei = ?`, args: [sale.imei] });
      if (imeiResult.rows.length > 0 && imeiResult.rows[0].status === 'SOLD') {
         // Should we error out? Wait, if we are restoring, it means it might have been deleted but imei was not released, 
         // or it was released and we reclaim it. Let's just claim it back if it exists.
      }
      batchStatements.push({
        sql: `UPDATE imei_registry SET status = 'SOLD', released_by = NULL, released_at = NULL, release_reason = NULL WHERE imei = ?`,
        args: [sale.imei]
      });
    }

    await db.batch(batchStatements, 'write');

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'UPDATE',
      entityType: 'SALE',
      entityId: transactionId,
      transactionId,
      imei: (sale.imei as string) || undefined,
      reason: 'Transaction restored',
      beforeJson: sale,
      ipAddress
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}