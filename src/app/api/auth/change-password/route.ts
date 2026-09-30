import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSession, requireAuth } from '@/lib/auth';
import { verifyPassword, hashPassword } from '@/lib/password';
import { createAuditLog } from '@/lib/audit';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(req);
    const body = await req.json();
    
    const { currentPassword, newPassword } = body;
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Current password and new password are required.' }, { status: 400 });
    }
    
    if (newPassword.length < 8) {
      return NextResponse.json({ error: 'New password must be at least 8 characters long.' }, { status: 400 });
    }

    const userResult = await db.execute({
      sql: `SELECT password_hash FROM users WHERE id = ? AND status = 'ACTIVE'`,
      args: [session.userId]
    });

    if (userResult.rows.length === 0) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const isValid = await verifyPassword(currentPassword, userResult.rows[0].password_hash as string);
    if (!isValid) {
      return NextResponse.json({ error: 'Incorrect current password.' }, { status: 401 });
    }

    const newPasswordHash = await hashPassword(newPassword);
    const timestamp = new Date().toISOString();

    await db.execute({
      sql: `UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?`,
      args: [newPasswordHash, timestamp, session.userId]
    });

    const token = await createSession({ ...session, mustChangePassword: false });
    cookies().set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    await createAuditLog({
      actorId: session.userId,
      action: 'UPDATE',
      entityType: 'USER',
      entityId: session.userId.toString(),
      reason: 'User changed password',
      ipAddress
    });

    return NextResponse.json({ success: true, message: 'Password updated successfully.' }, { status: 200 });
  } catch (error) {
    console.error('Change password error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}