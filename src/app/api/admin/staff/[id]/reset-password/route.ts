import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { createAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin(req);
    const id = params.id;
    const body = await req.json();
    const { newPassword } = body;

    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json({ error: 'Invalid new password' }, { status: 400 });
    }

    const passwordHash = await hashPassword(newPassword);
    const timestamp = new Date().toISOString();

    await db.execute({
      sql: `UPDATE users SET password_hash = ?, must_change_password = 1, updated_at = ? WHERE id = ?`,
      args: [passwordHash, timestamp, id]
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'UPDATE',
      entityType: 'USER',
      entityId: id,
      reason: 'Admin reset password',
      ipAddress
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}