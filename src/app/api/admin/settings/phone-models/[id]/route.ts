import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { status } = await request.json();
    if (!status) return NextResponse.json({ error: 'Missing status' }, { status: 400 });
    
    await db.execute({
      sql: "UPDATE phone_models SET status = ?, updated_at = datetime('now') WHERE id = ?",
      args: [status, params.id]
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
