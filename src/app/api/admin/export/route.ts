import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { generateSalesReport } from '@/lib/excel';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin(req);
    const { searchParams } = new URL(req.url);
    const dateFrom = searchParams.get('dateFrom') as string;
    const dateTo = searchParams.get('dateTo') as string;
    const userId = searchParams.get('userId');
    const storeId = searchParams.get('storeId');

    if (!dateFrom || !dateTo) {
      return NextResponse.json({ error: 'dateFrom and dateTo are required' }, { status: 400 });
    }

    let sql = `
      SELECT se.*, u.name as staff_name, u.employee_id, s.name as store_name
      FROM sales_entries se
      LEFT JOIN users u ON se.user_id = u.id
      LEFT JOIN stores s ON se.store_id = s.id
      WHERE se.sale_date >= ? AND se.sale_date <= ? AND se.status = 'ACTIVE'
    `;
    const args: any[] = [dateFrom, dateTo];

    if (userId) {
      sql += ` AND se.user_id = ?`;
      args.push(userId);
    }
    if (storeId) {
      sql += ` AND se.store_id = ?`;
      args.push(storeId);
    }
    
    sql += ` ORDER BY se.sale_date DESC`;

    const salesResult = await db.execute({ sql, args });

    // In a generic admin report, we might not have a single staff name or targets if it's aggregate.
    // Assuming generateSalesReport is flexible enough.
    const buffer = await generateSalesReport({
      staffName: userId ? salesResult.rows[0]?.staff_name as string || 'Unknown' : 'All Staff',
      employeeId: userId ? salesResult.rows[0]?.employee_id as string || 'Unknown' : 'All',
      storeName: userId ? salesResult.rows[0]?.store_name as string || 'Unknown Store' : 'All Stores',
      dateFrom,
      dateTo,
      salesEntries: salesResult.rows as any[],
      targets: []
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="admin-report-${dateFrom}-to-${dateTo}.xlsx"`
      }
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}