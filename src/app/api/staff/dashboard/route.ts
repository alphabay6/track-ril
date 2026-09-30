import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth(req);
    
    // Get targets
    const targetsSql = `SELECT target_type, target_value FROM targets WHERE user_id = ? AND period_type = 'MONTHLY' AND effective_from <= date('now') AND (effective_to IS NULL OR effective_to >= date('now'))`;
    const targetsResult = await db.execute({ sql: targetsSql, args: [session.userId] });
    
    let boxTarget = 0, attachTarget = 0, revenueTarget = 0, rcpTarget = 0;
    let grTarget = 0, leadTarget = 0, nobTarget = 0;
    for (const row of targetsResult.rows) {
      if (row.target_type === 'PHONE') boxTarget = row.target_value as number;
      if (row.target_type === 'ATTACH') attachTarget = row.target_value as number;
      if (row.target_type === 'VALUE') revenueTarget = row.target_value as number;
      if (row.target_type === 'RCP') rcpTarget = row.target_value as number;
      if (row.target_type === 'GR') grTarget = row.target_value as number;
      if (row.target_type === 'LEAD') leadTarget = row.target_value as number;
      if (row.target_type === 'NOB') nobTarget = row.target_value as number;
    }
    
    // Calculate metrics
    const metricsSql = `
      SELECT 
        CASE 
          WHEN sale_date = date('now', 'localtime') THEN 'today'
          WHEN sale_date >= date('now', 'weekday 0', '-6 days', 'localtime') THEN 'week'
          WHEN strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now', 'localtime') THEN 'month'
          ELSE 'other'
        END as period,
        COUNT(*) as total_sales,
        SUM(has_phone) as box_count,
        SUM(total_amount) as total_revenue,
        SUM(gr_value) as gr_value,
        SUM(has_attach) as attach_count,
        SUM(has_rcp) as rcp_count,
        COUNT(DISTINCT pos_no || '-' || bill_no) as nob_count
      FROM sales_entries
      WHERE user_id = ? AND status = 'ACTIVE'
      GROUP BY period
    `;
    
    const metricsResult = await db.execute({ sql: metricsSql, args: [session.userId] });
    
    const initMetrics = () => ({
      boxes: 0, attachCount: 0, attachRevenue: 0, totalRevenue: 0,
      grCount: 0, rcpCount: 0, rcpRevenue: 0, nob: 0, leads: 0
    });
    
    const dashboardData = {
      today: initMetrics(),
      week: initMetrics(),
      month: initMetrics(),
      targets: {
        boxes: boxTarget,
        attach: attachTarget,
        revenue: revenueTarget,
        rcp: rcpTarget,
        grCount: grTarget,
        leads: leadTarget,
        nob: nobTarget,
      }
    };
    
    for (const row of metricsResult.rows) {
      const period = row.period as string;
      if (period === 'today' || period === 'week' || period === 'month') {
        dashboardData[period].boxes = (row.box_count as number) || 0;
        dashboardData[period].attachCount = (row.attach_count as number) || 0;
        dashboardData[period].totalRevenue = (row.total_revenue as number) || 0;
        dashboardData[period].grCount = (row.gr_value as number) || 0;
        dashboardData[period].rcpCount = (row.rcp_count as number) || 0;
        dashboardData[period].nob = (row.nob_count as number) || 0;
        // Approximation for attachRevenue, rcpRevenue, leads since we don't have separate sums in this query
      }
    }
    
    // Fill missing sums for attachRevenue, rcpRevenue, leads_count
    const detailedMetricsSql = `
      SELECT 
        CASE 
          WHEN sale_date = date('now', 'localtime') THEN 'today'
          WHEN sale_date >= date('now', 'weekday 0', '-6 days', 'localtime') THEN 'week'
          WHEN strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now', 'localtime') THEN 'month'
          ELSE 'other'
        END as period,
        SUM(attach_amount) as attach_revenue,
        SUM(rcp_amount) as rcp_revenue,
        SUM(leads_count) as leads_count
      FROM sales_entries
      WHERE user_id = ? AND status = 'ACTIVE'
      GROUP BY period
    `;
    const detailedMetricsResult = await db.execute({ sql: detailedMetricsSql, args: [session.userId] });
    
    for (const row of detailedMetricsResult.rows) {
      const period = row.period as string;
      if (period === 'today' || period === 'week' || period === 'month') {
        dashboardData[period].attachRevenue = (row.attach_revenue as number) || 0;
        dashboardData[period].rcpRevenue = (row.rcp_revenue as number) || 0;
        dashboardData[period].leads = (row.leads_count as number) || 0;
      }
    }
    
    // Add today to week and month, and week to month since they are inclusive
    dashboardData.week.boxes += dashboardData.today.boxes;
    dashboardData.week.attachCount += dashboardData.today.attachCount;
    dashboardData.week.totalRevenue += dashboardData.today.totalRevenue;
    dashboardData.week.grCount += dashboardData.today.grCount;
    dashboardData.week.rcpCount += dashboardData.today.rcpCount;
    dashboardData.week.nob += dashboardData.today.nob;
    dashboardData.week.attachRevenue += dashboardData.today.attachRevenue;
    dashboardData.week.rcpRevenue += dashboardData.today.rcpRevenue;
    dashboardData.week.leads += dashboardData.today.leads;

    dashboardData.month.boxes += dashboardData.week.boxes;
    dashboardData.month.attachCount += dashboardData.week.attachCount;
    dashboardData.month.totalRevenue += dashboardData.week.totalRevenue;
    dashboardData.month.grCount += dashboardData.week.grCount;
    dashboardData.month.rcpCount += dashboardData.week.rcpCount;
    dashboardData.month.nob += dashboardData.week.nob;
    dashboardData.month.attachRevenue += dashboardData.week.attachRevenue;
    dashboardData.month.rcpRevenue += dashboardData.week.rcpRevenue;
    dashboardData.month.leads += dashboardData.week.leads;

    const metric = (achieved: number, target: number) => ({
      target,
      achieved,
      percentage: target > 0 ? (achieved / target) * 100 : null,
    });
    const periodData = (period: 'today' | 'week' | 'month') => {
      const values = dashboardData[period];
      return {
        metrics: {
          value: metric(values.totalRevenue, revenueTarget),
          phone: metric(values.boxes, boxTarget),
          attach: metric(values.attachCount, attachTarget),
          rcp: metric(values.rcpCount, rcpTarget),
          grCount: metric(values.grCount, grTarget),
          leads: metric(values.leads, leadTarget),
          nob: metric(values.nob, nobTarget),
        },
      };
    };

    return NextResponse.json({
      today: periodData('today'),
      thisWeek: periodData('week'),
      thisMonth: periodData('month'),
      targets: dashboardData.targets,
    }, { status: 200 });
  } catch (error) {
    console.error('Staff dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}