import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ITEMS_PER_PAGE } from '@/lib/constants';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth(req);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const status = searchParams.get('status') || 'ACTIVE';
    const search = searchParams.get('search');

    let conditions = ['user_id = ?'];
    let args: any[] = [session.userId];

    if (status) {
      conditions.push('status = ?');
      args.push(status);
    }
    if (dateFrom) {
      conditions.push('sale_date >= ?');
      args.push(dateFrom);
    }
    if (dateTo) {
      conditions.push('sale_date <= ?');
      args.push(dateTo);
    }
    if (search) {
      conditions.push('(transaction_id LIKE ? OR pos_no LIKE ?)');
      args.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const countRes = await db.execute({
      sql: `SELECT COUNT(*) as total FROM sales_entries ${whereClause}`,
      args
    });
    const total = (countRes.rows[0] as any).total;

    const limit = ITEMS_PER_PAGE;
    const offset = (page - 1) * limit;

    const { rows } = await db.execute({
      sql: `SELECT * FROM sales_entries ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      args: [...args, limit, offset]
    });

    return NextResponse.json({ entries: rows, total, page, pageSize: limit });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}