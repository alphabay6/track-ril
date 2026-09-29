import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import { createSession } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { loginSchema } from '@/lib/validators';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'Unknown';
    const rateLimit = await checkRateLimit(ip);

    if (!rateLimit.allowed) {
      return NextResponse.json({ error: 'Too many attempts, please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: 'Invalid input parameters.' }, { status: 400 });
    }

    const { employeeId, password } = result.data;

    const userResult = await db.execute({
      sql: `SELECT id, employee_id, password_hash, role, name, store_id, active, must_change_password 
            FROM users WHERE employee_id = ? AND active = 1`,
      args: [employeeId]
    });

    const user = userResult.rows[0];
    const timestamp = new Date().toISOString();

    if (!user) {
      await db.execute({
        sql: `INSERT INTO login_logs (employee_id, user_id, success, ip_address, user_agent, created_at) 
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [employeeId, null, 0, ip, userAgent, timestamp]
      });
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    const isValid = await verifyPassword(password, user.password_hash as string);

    if (!isValid) {
      await db.execute({
        sql: `INSERT INTO login_logs (employee_id, user_id, success, ip_address, user_agent, created_at) 
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [employeeId, user.id, 0, ip, userAgent, timestamp]
      });
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    await db.execute({
      sql: `INSERT INTO login_logs (employee_id, user_id, success, ip_address, user_agent, created_at) 
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [employeeId, user.id, 1, ip, userAgent, timestamp]
    });

    const sessionPayload = {
      userId: user.id as number,
      employeeId: user.employee_id as string,
      role: user.role as 'ADMIN' | 'STAFF',
      name: user.name as string,
      storeId: user.store_id as number | null,
      mustChangePassword: Boolean(user.must_change_password)
    };

    const token = await createSession(sessionPayload);
    cookies().set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });

    return NextResponse.json({ success: true, user: sessionPayload }, { status: 200 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}