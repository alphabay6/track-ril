import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = (page - 1) * limit;

    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const storeId = searchParams.get('storeId');
    const userId = searchParams.get('userId');
    const search = searchParams.get('search')?.trim();

    let filterSql = "WHERE se.status = 'ACTIVE'";
    const args: any[] = [];

    if (dateFrom) { filterSql += " AND se.sale_date >= ?"; args.push(dateFrom); }
    if (dateTo) { filterSql += " AND se.sale_date <= ?"; args.push(dateTo); }
    if (storeId) { filterSql += " AND se.store_id = ?"; args.push(storeId); }
    if (userId) { filterSql += " AND se.user_id = ?"; args.push(userId); }
    if (search) { filterSql += " AND (u.employee_id LIKE ? OR u.name LIKE ?)"; args.push(`%${search}%`, `%${search}%`); }

    const countSql = `
      SELECT COUNT(*) as total
      FROM sales_entries se
      LEFT JOIN users u ON se.user_id = u.id
      ${filterSql}
    `;
    const countResult = await db.execute({ sql: countSql, args });
    const total = countResult.rows[0].total as number;

    const dataSql = `
      SELECT se.*, u.name as user_name, u.employee_id, s.name as store_name
      FROM sales_entries se
      LEFT JOIN users u ON se.user_id = u.id
      LEFT JOIN stores s ON se.store_id = s.id
      ${filterSql}
      ORDER BY se.created_at DESC
      LIMIT ? OFFSET ?
    `;
    args.push(limit, offset);
    const dataResult = await db.execute({ sql: dataSql, args });

    return NextResponse.json({
      entries: dataResult.rows,
      total,
      page,
      pageSize: limit
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}