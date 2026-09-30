import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { generateSalesReport } from '@/lib/excel';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth(req);
    const { searchParams } = new URL(req.url);
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    if (!dateFrom || !dateTo) {
      return NextResponse.json({ error: 'dateFrom and dateTo are required' }, { status: 400 });
    }

    const salesSql = `
      SELECT s.*, st.name as store_name
      FROM sales_entries s
      LEFT JOIN stores st ON s.store_id = st.id
      WHERE s.user_id = ? AND s.sale_date >= ? AND s.sale_date <= ? AND s.status = 'ACTIVE'
      ORDER BY s.sale_date DESC
    `;
    const salesResult = await db.execute({ sql: salesSql, args: [session.userId, dateFrom, dateTo] });

    const targetsSql = `
      SELECT target_type, target_value FROM targets 
      WHERE user_id = ? AND period_type = 'MONTHLY' 
      AND effective_from <= ? AND (effective_to IS NULL OR effective_to >= ?)
    `;
    const targetsResult = await db.execute({ sql: targetsSql, args: [session.userId, dateTo, dateFrom] });
    
    let targets: any = { boxes: 0, attach: 0, revenue: 0, rcp: 0 };
    for (const row of targetsResult.rows) {
      if (row.target_type === 'BOX') targets.boxes = row.target_value;
      if (row.target_type === 'ATTACH') targets.attach = row.target_value;
      if (row.target_type === 'REVENUE') targets.revenue = row.target_value;
      if (row.target_type === 'RCP') targets.rcp = row.target_value;
    }

    const storeName = salesResult.rows.length > 0 ? (salesResult.rows[0].store_name as string) : 'Unknown Store';

    const buffer = await generateSalesReport({
      staffName: session.name,
      employeeId: session.employeeId,
      storeName: storeName,
      dateFrom,
      dateTo,
      salesEntries: salesResult.rows as any[],
      targets
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="sales-report-${session.employeeId}-${dateFrom}-to-${dateTo}.xlsx"`
      }
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}