import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const result = await db.execute('SELECT 1 as alive');
    if (result.rows[0].alive === 1) {
      return NextResponse.json({ status: 'ok', database: 'connected' }, { status: 200 });
    }
    return NextResponse.json({ status: 'error', database: 'unexpected response' }, { status: 500 });
  } catch (error) {
    return NextResponse.json({ status: 'error', database: 'disconnected' }, { status: 500 });
  }
}