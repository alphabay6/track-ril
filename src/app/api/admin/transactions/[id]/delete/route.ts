import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin(req);
    const transactionId = params.id;
    const body = await req.json();
    const { deleteReason, releaseImei } = body;

    const saleResult = await db.execute({ sql: `SELECT * FROM sales_entries WHERE transaction_id = ?`, args: [transactionId] });
    if (saleResult.rows.length === 0) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }
    const sale = saleResult.rows[0];
    const timestamp = new Date().toISOString();

    const batchStatements = [
      {
        sql: `UPDATE sales_entries SET status = 'DELETED', updated_at = ? WHERE transaction_id = ?`,
        args: [timestamp, transactionId]
      }
    ];

    if (releaseImei && sale.imei && sale.has_phone && !sale.manual_imei) {
      batchStatements.push({
        sql: `UPDATE imei_registry SET status = 'RELEASED', released_by = ?, released_at = ?, release_reason = ? WHERE imei = ?`,
        args: [session.userId, timestamp, deleteReason || 'Transaction deleted', sale.imei]
      });
    }

    await db.batch(batchStatements, 'write');

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'DELETE',
      entityType: 'SALE',
      entityId: transactionId,
      transactionId,
      imei: (sale.imei as string) || undefined,
      reason: deleteReason,
      beforeJson: JSON.stringify(sale),
      ipAddress
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}