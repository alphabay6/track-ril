import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month') || new Date().toISOString().substring(0, 7); // YYYY-MM
    const startDate = `${month}-01`;
    const endDate = new Date(new Date(startDate).setMonth(new Date(startDate).getMonth() + 1)).toISOString().split('T')[0];

    const staffSql = `SELECT id, name, employee_id FROM users WHERE role = 'STAFF' AND status = 'ACTIVE'`;
    const staffResult = await db.execute(staffSql);

    const salesSql = `
      SELECT user_id, 
        SUM(has_phone) as boxes, 
        SUM(total_amount) as revenue, 
        SUM(has_attach) as attach, 
        SUM(has_rcp) as rcp
      FROM sales_entries 
      WHERE sale_date >= ? AND sale_date < ? AND status = 'ACTIVE'
      GROUP BY user_id
    `;
    const salesResult = await db.execute({ sql: salesSql, args: [startDate, endDate] });
    const salesMap = new Map(salesResult.rows.map(r => [r.user_id, r]));

    const targetsSql = `
      SELECT user_id, target_type, target_value FROM targets 
      WHERE period_type = 'MONTHLY' 
      AND effective_from <= ? AND (effective_to IS NULL OR effective_to >= ?)
    `;
    const targetsResult = await db.execute({ sql: targetsSql, args: [endDate, startDate] });
    const targetsMap = new Map();
    for (const row of targetsResult.rows) {
      if (!targetsMap.has(row.user_id)) targetsMap.set(row.user_id, { boxes: 0, attach: 0, revenue: 0, rcp: 0 });
      const t = targetsMap.get(row.user_id);
      if (row.target_type === 'BOX') t.boxes = row.target_value;
      if (row.target_type === 'ATTACH') t.attach = row.target_value;
      if (row.target_type === 'REVENUE') t.revenue = row.target_value;
      if (row.target_type === 'RCP') t.rcp = row.target_value;
    }

    const report = staffResult.rows.map(staff => {
      const sales = salesMap.get(staff.id) || { boxes: 0, attach: 0, revenue: 0, rcp: 0 };
      const targets = targetsMap.get(staff.id) || { boxes: 0, attach: 0, revenue: 0, rcp: 0 };
      return {
        id: staff.id,
        name: staff.name,
        employee_id: staff.employee_id,
        metrics: {
          boxes: sales.boxes || 0,
          revenue: sales.revenue || 0,
          attach: sales.attach || 0,
          rcp: sales.rcp || 0
        },
        targets
      };
    });

    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}