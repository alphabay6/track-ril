import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const result = await db.execute('SELECT * FROM stores ORDER BY code ASC');
    return NextResponse.json({ stores: result.rows });
  } catch (error) {
    console.error('Failed to fetch stores:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { code, name, clusterName = '' } = await request.json();
    if (!code || !name) return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    
    await db.execute({
      sql: "INSERT INTO stores (id, code, name, cluster_name, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))",
      args: [crypto.randomUUID(), code.trim(), name.trim(), String(clusterName).trim(), 'ACTIVE']
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('UNIQUE constraint failed: stores.code')) {
      return NextResponse.json({ error: 'A store with this code already exists.' }, { status: 409 });
    }
    console.error('Failed to create store:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
