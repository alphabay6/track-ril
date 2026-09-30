import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { searchParams } = new URL(req.url);
    const today = new Date().toISOString().split('T')[0];
    const dateFrom = searchParams.get('dateFrom') || today;
    const dateTo = searchParams.get('dateTo') || dateFrom;
    const staffId = searchParams.get('staffId');
    const storeId = searchParams.get('storeId');
    const search = searchParams.get('search')?.trim();

    let salesFilter = "WHERE se.status = 'ACTIVE' AND se.sale_date >= ? AND se.sale_date <= ?";
    const salesArgs: any[] = [dateFrom, dateTo];
    if (storeId) { salesFilter += ' AND se.store_id = ?'; salesArgs.push(storeId); }
    if (staffId) { salesFilter += ' AND se.user_id = ?'; salesArgs.push(staffId); }
    if (search) {
      salesFilter += ' AND (u.employee_id LIKE ? OR u.name LIKE ?)';
      salesArgs.push(`%${search}%`, `%${search}%`);
    }
    
    const summarySql = `
      SELECT 
        COUNT(DISTINCT se.transaction_id) as total_transactions,
        SUM(has_phone) as total_boxes,
        SUM(total_amount) as total_revenue,
        SUM(has_attach) as total_attach,
        SUM(has_rcp) as total_rcp,
        SUM(gr_value) as total_gr_count,
        SUM(leads_count) as total_leads,
        COUNT(DISTINCT se.pos_no || '-' || se.bill_no) as total_nob
      FROM sales_entries se
      LEFT JOIN users u ON se.user_id = u.id
      ${salesFilter}
    `;
    const summaryResult = await db.execute({ sql: summarySql, args: salesArgs });
    const summary = summaryResult.rows[0] || {};

    let staffFilter = "WHERE u.role = 'STAFF' AND u.status = 'ACTIVE'";
    const staffArgs: any[] = [dateFrom, dateTo];
    if (storeId) { staffFilter += ' AND u.store_id = ?'; staffArgs.push(storeId); }
    if (staffId) { staffFilter += ' AND u.id = ?'; staffArgs.push(staffId); }
    if (search) {
      staffFilter += ' AND (u.employee_id LIKE ? OR u.name LIKE ?)';
      staffArgs.push(`%${search}%`, `%${search}%`);
    }
    const salesJoinFilter = storeId ? ' AND se.store_id = ?' : '';
    const performanceArgs = storeId ? [dateFrom, dateTo, storeId, ...staffArgs.slice(2)] : staffArgs;

    const staffPerformanceSql = `
      SELECT 
        u.id, u.name, u.employee_id AS employeeId, COALESCE(s.name, 'Unassigned') AS storeName,
        COALESCE(SUM(se.has_phone), 0) as phones,
        COALESCE(SUM(se.total_amount), 0) as revenue,
        COALESCE(SUM(se.has_attach), 0) as attach,
        COALESCE(SUM(se.has_rcp), 0) as rcp,
        COALESCE(SUM(se.gr_value), 0) as grCount,
        COALESCE(SUM(se.leads_count), 0) as leads,
        COUNT(DISTINCT CASE WHEN se.id IS NOT NULL THEN se.pos_no || '-' || se.bill_no END) as nob
      FROM users u
      LEFT JOIN stores s ON u.store_id = s.id
      LEFT JOIN sales_entries se ON u.id = se.user_id AND se.sale_date >= ? AND se.sale_date <= ? AND se.status = 'ACTIVE'${salesJoinFilter}
      ${staffFilter}
      GROUP BY u.id
      ORDER BY revenue DESC
    `;
    const staffResult = await db.execute({ sql: staffPerformanceSql, args: performanceArgs });

    return NextResponse.json({
      summary: {
        totalTransactions: summary.total_transactions || 0,
        totalBoxes: summary.total_boxes || 0,
        totalValue: summary.total_revenue || 0,
        totalRevenue: summary.total_revenue || 0,
        totalAttach: summary.total_attach || 0,
        totalRcp: summary.total_rcp || 0,
        totalGrValue: summary.total_gr_count || 0,
        phones: summary.total_boxes || 0,
        attach: summary.total_attach || 0,
        rcp: summary.total_rcp || 0,
        grCount: summary.total_gr_count || 0,
        leads: summary.total_leads || 0,
        nob: summary.total_nob || 0
      },
      staffPerformance: staffResult.rows
    }, { status: 200 });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}