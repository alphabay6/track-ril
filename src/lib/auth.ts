import { SignJWT, jwtVerify } from 'jose';
import { SESSION_COOKIE_NAME, SESSION_EXPIRY } from './constants';
import type { SessionPayload } from '@/types';

const getSecret = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export async function createSession(payload: SessionPayload): Promise<string> {
  const jwt = await new SignJWT({ ...payload } as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(SESSION_EXPIRY)
    .sign(getSecret());

  return jwt;
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSessionFromRequest(request: Request): Promise<SessionPayload | null> {
  const cookieHeader = request.headers.get('cookie') || '';
  const cookies = Object.fromEntries(
    cookieHeader.split(';').map(c => {
      const [key, ...val] = c.trim().split('=');
      return [key, val.join('=')];
    })
  );
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  return verifySession(token);
}

export async function verifyAuth(request: Request): Promise<SessionPayload | null> {
  return getSessionFromRequest(request);
}

export async function requireAuth(request: Request): Promise<SessionPayload> {
  const session = await getSessionFromRequest(request);
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}

export async function requireAdmin(request: Request): Promise<SessionPayload> {
  const session = await requireAuth(request);
  if (session.role !== 'ADMIN') {
    throw new Error('Forbidden: Admin access required');
  }
  return session;
}
