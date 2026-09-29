import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const result = await db.execute('SELECT * FROM rcp_plans ORDER BY amount ASC');
    return NextResponse.json({ plans: result.rows });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { name, amount, tenureMonths } = await request.json();
    if (!name || amount === undefined || tenureMonths === undefined) return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    
    await db.execute({
      sql: 'INSERT INTO rcp_plans (id, name, amount, tenure_months, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime("now"), datetime("now"))',
      args: [crypto.randomUUID(), name, amount, tenureMonths, 'ACTIVE']
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
