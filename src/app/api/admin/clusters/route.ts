import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { searchParams } = new URL(request.url);
    const today = new Date().toISOString().slice(0, 10);
    const dateFrom = searchParams.get('dateFrom') || `${today.slice(0, 7)}-01`;
    const dateTo = searchParams.get('dateTo') || today;
    const storeId = searchParams.get('storeId');
    const staffId = searchParams.get('staffId');

    let salesJoin = "se.store_id = s.id AND se.status = 'ACTIVE' AND se.sale_date >= ? AND se.sale_date <= ?";
    const args: string[] = [dateFrom, dateTo];
    if (staffId) {
      salesJoin += ' AND se.user_id = ?';
      args.push(staffId);
    }

    let storeFilter = "WHERE s.status = 'ACTIVE'";
    if (storeId) {
      storeFilter += ' AND s.id = ?';
      args.push(storeId);
    }

    const result = await db.execute({
      sql: `
        SELECT
          COALESCE(NULLIF(TRIM(s.cluster_name), ''), 'Unassigned') AS clusterName,
          COUNT(DISTINCT s.id) AS stores,
          COUNT(DISTINCT se.id) AS transactions,
          COUNT(DISTINCT CASE WHEN se.id IS NOT NULL THEN se.pos_no || '-' || se.bill_no END) AS nob,
          COALESCE(SUM(se.has_phone), 0) AS phones,
          COALESCE(SUM(se.has_attach), 0) AS attach,
          COALESCE(SUM(se.has_rcp), 0) AS rcp,
          COALESCE(SUM(se.gr_value), 0) AS grCount,
          COALESCE(SUM(se.leads_count), 0) AS leads,
          COALESCE(SUM(se.total_amount), 0) AS totalValue
        FROM stores s
        LEFT JOIN sales_entries se ON ${salesJoin}
        ${storeFilter}
        GROUP BY COALESCE(NULLIF(TRIM(s.cluster_name), ''), 'Unassigned')
        ORDER BY clusterName ASC
      `,
      args,
    });

    return NextResponse.json({ clusters: result.rows });
  } catch (error) {
    console.error('Failed to load cluster summary:', error);
    return NextResponse.json({ error: 'Failed to load cluster summary.' }, { status: 500 });
  }
}