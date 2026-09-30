import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { searchParams } = new URL(req.url);
    const today = new Date().toISOString().slice(0, 10);
    const dateFrom = searchParams.get('dateFrom') || `${today.slice(0, 7)}-01`;
    const dateTo = searchParams.get('dateTo') || today;
    const storeId = searchParams.get('storeId');
    const staffId = searchParams.get('staffId');
    const search = searchParams.get('search')?.trim();

    let staffFilter = "WHERE u.role = 'STAFF' AND u.status = 'ACTIVE'";
    const staffArgs: string[] = [];
    if (storeId) { staffFilter += ' AND u.store_id = ?'; staffArgs.push(storeId); }
    if (staffId) { staffFilter += ' AND u.id = ?'; staffArgs.push(staffId); }
    if (search) {
      staffFilter += ' AND (u.employee_id LIKE ? OR u.name LIKE ?)';
      staffArgs.push(`%${search}%`, `%${search}%`);
    }

    let salesFilter = "se.status = 'ACTIVE' AND se.sale_date >= ? AND se.sale_date <= ?";
    const salesArgs: string[] = [dateFrom, dateTo];
    if (storeId) { salesFilter += ' AND se.store_id = ?'; salesArgs.push(storeId); }

    const result = await db.execute({
      sql: `
        SELECT u.id, u.name, u.employee_id AS employeeId, s.name AS storeName,
          COALESCE(SUM(se.has_phone), 0) AS phones,
          COALESCE(SUM(se.total_amount), 0) AS revenue,
          COALESCE(SUM(se.has_attach), 0) AS attach,
          COALESCE(SUM(se.has_rcp), 0) AS rcp,
          COALESCE(SUM(se.gr_value), 0) AS grCount,
          COALESCE(SUM(se.leads_count), 0) AS leads,
          COUNT(DISTINCT CASE WHEN se.id IS NOT NULL THEN se.pos_no || '-' || se.bill_no END) AS nob
        FROM users u
        LEFT JOIN stores s ON u.store_id = s.id
        LEFT JOIN sales_entries se ON se.user_id = u.id AND ${salesFilter}
        ${staffFilter}
        GROUP BY u.id
        ORDER BY revenue DESC, u.name ASC
      `,
      args: [...salesArgs, ...staffArgs],
    });
    const entries = result.rows;
    const summary = entries.reduce((totals, row) => ({
      phones: totals.phones + Number(row.phones || 0),
      revenue: totals.revenue + Number(row.revenue || 0),
      attach: totals.attach + Number(row.attach || 0),
      rcp: totals.rcp + Number(row.rcp || 0),
      grCount: totals.grCount + Number(row.grCount || 0),
      leads: totals.leads + Number(row.leads || 0),
      nob: totals.nob + Number(row.nob || 0),
    }), { phones: 0, revenue: 0, attach: 0, rcp: 0, grCount: 0, leads: 0, nob: 0 });

    return NextResponse.json({ entries, summary, dateFrom, dateTo }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}