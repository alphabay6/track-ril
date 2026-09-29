import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    
    const summarySql = `
      SELECT 
        COUNT(*) as total_transactions,
        SUM(has_phone) as total_boxes,
        SUM(total_amount) as total_revenue,
        SUM(has_attach) as total_attach,
        SUM(has_rcp) as total_rcp,
        SUM(gr_value) as total_gr_value
      FROM sales_entries
      WHERE sale_date = ? AND status = 'ACTIVE'
    `;
    const summaryResult = await db.execute({ sql: summarySql, args: [date] });
    const summary = summaryResult.rows[0] || {};

    const staffPerformanceSql = `
      SELECT 
        u.id as user_id, u.name, u.employee_id, s.name as store_name,
        SUM(se.has_phone) as boxes,
        SUM(se.total_amount) as revenue,
        SUM(se.has_attach) as attach,
        SUM(se.has_rcp) as rcp
      FROM users u
      LEFT JOIN stores s ON u.store_id = s.id
      LEFT JOIN sales_entries se ON u.id = se.user_id AND se.sale_date = ? AND se.status = 'ACTIVE'
      WHERE u.role = 'STAFF' AND u.status = 'ACTIVE'
      GROUP BY u.id
      ORDER BY revenue DESC
    `;
    const staffResult = await db.execute({ sql: staffPerformanceSql, args: [date] });

    return NextResponse.json({
      summary: {
        totalTransactions: summary.total_transactions || 0,
        totalBoxes: summary.total_boxes || 0,
        totalRevenue: summary.total_revenue || 0,
        totalAttach: summary.total_attach || 0,
        totalRcp: summary.total_rcp || 0,
        totalGrValue: summary.total_gr_value || 0
      },
      staffPerformance: staffResult.rows
    }, { status: 200 });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}