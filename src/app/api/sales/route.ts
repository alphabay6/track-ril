import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { createSaleSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';

function generateTransactionId(): string {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `RD-${yyyy}${mm}${dd}-${randomStr}`;
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(req);
    const body = await req.json();
    const result = createSaleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: 'Please correct the highlighted sale fields.',
        issues: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      }, { status: 400 });
    }

    const data = result.data;
    const storeId = session.storeId;

    if (!storeId) {
      return NextResponse.json({ error: 'User does not belong to a store.' }, { status: 400 });
    }

    const transactionId = generateTransactionId();
    const saleDate = new Date().toISOString().split('T')[0];
    const timestamp = new Date().toISOString();

    const saleInsertSql = `
      INSERT INTO sales_entries (
        transaction_id, user_id, store_id, sale_date, pos_no, bill_no, primary_type,
        has_phone, phone_brand, phone_model, ean, imei, manual_imei, phone_amount,
        has_attach, attach_type, attach_amount, has_rcp, rcp_plan, rcp_amount,
        rcp_tenure, total_amount, gr_value, leads_count, notes, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
    `;

    const saleInsertArgs = [
      transactionId, session.userId, storeId, saleDate, data.posNo, data.billNo, data.primaryType,
      data.hasPhone ? 1 : 0, data.phoneBrand || null, data.phoneModel || null, data.ean || null,
      data.imei || null, data.manualImei ? 1 : 0, data.phoneAmount || null,
      data.hasAttach ? 1 : 0, data.attachType || null, data.attachAmount || null,
      data.hasRcp ? 1 : 0, data.rcpPlan || null, data.rcpAmount || null, data.rcpTenure || null,
      data.totalAmount, data.grValue, data.leadsCount, data.notes || null, timestamp, timestamp
    ];

    const batchStatements = [{ sql: saleInsertSql, args: saleInsertArgs }];

    if (data.hasPhone && data.imei) {
      const imeiInsertSql = `
        INSERT INTO imei_registry (
          imei, first_user_id, first_transaction_id, status, created_at
        ) VALUES (?, ?, ?, 'ACTIVE', ?)
      `;
      const imeiInsertArgs = [data.imei, session.userId, transactionId, timestamp];
      batchStatements.push({ sql: imeiInsertSql, args: imeiInsertArgs });
    }

    await db.batch(batchStatements, 'write');

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'CREATE',
      entityType: 'SALE',
      entityId: transactionId,
      transactionId: transactionId,
      imei: data.imei || undefined,
      afterJson: { ...data, transactionId, storeId },
      ipAddress
    });

    return NextResponse.json({ success: true, transactionId }, { status: 201 });
  } catch (error) {
    console.error('Sale creation error:', error);
    if ((error as any).message?.includes('UNIQUE constraint failed: imei_registry.imei')) {
      return NextResponse.json({ error: 'This IMEI has already been recorded.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth(req);
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 50;
    const offset = (page - 1) * limit;
    
    let sql = `SELECT * FROM sales_entries WHERE user_id = ? AND status = 'ACTIVE'`;
    const args: any[] = [session.userId];
    
    const dateFrom = searchParams.get('dateFrom');
    if (dateFrom) {
      sql += ` AND sale_date >= ?`;
      args.push(dateFrom);
    }
    
    const dateTo = searchParams.get('dateTo');
    if (dateTo) {
      sql += ` AND sale_date <= ?`;
      args.push(dateTo);
    }
    
    sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    args.push(limit, offset);
    
    const countSql = `SELECT COUNT(*) as total FROM sales_entries WHERE user_id = ? AND status = 'ACTIVE'`;
    
    const countResult = await db.execute({ sql: countSql, args: [session.userId] });
    const total = countResult.rows[0].total as number;
    
    const results = await db.execute({ sql, args });
    
    return NextResponse.json({ 
      success: true, 
      data: results.rows,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
    }, { status: 200 });
  } catch (error) {
    console.error('Fetch sales error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}