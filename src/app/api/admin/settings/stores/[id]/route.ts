import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { status, clusterName } = await request.json();
    if (status === undefined && clusterName === undefined) {
      return NextResponse.json({ error: 'No store changes provided' }, { status: 400 });
    }

    const updates: string[] = [];
    const args: any[] = [];
    if (status !== undefined) { updates.push('status = ?'); args.push(status); }
    if (clusterName !== undefined) { updates.push('cluster_name = ?'); args.push(String(clusterName).trim()); }
    updates.push("updated_at = datetime('now')");
    args.push(params.id);

    await db.execute({ sql: `UPDATE stores SET ${updates.join(', ')} WHERE id = ?`, args });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
