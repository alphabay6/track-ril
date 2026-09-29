import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow unrestricted paths except login which needs special handling
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // NOTE: We use literal 'session' here because middleware runs in Edge runtime
  // and importing from @/lib/constants may pull in unsupported Node.js modules.
  const token = request.cookies.get('session')?.value;

  if (!token) {
    if (pathname === '/login') {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const secret = new TextEncoder().encode(process.env.SESSION_SECRET);
    const { payload } = await jwtVerify(token, secret);

    const user = payload as {
      id: string;
      role: 'ADMIN' | 'STAFF';
      mustChangePassword?: boolean;
    };

    if (pathname === '/login') {
      return NextResponse.redirect(
        new URL(user.role === 'ADMIN' ? '/admin/dashboard' : '/staff/dashboard', request.url)
      );
    }

    if (user.mustChangePassword && pathname !== '/change-password') {
      return NextResponse.redirect(new URL('/change-password', request.url));
    }

    if (!user.mustChangePassword && pathname === '/change-password') {
      return NextResponse.redirect(
        new URL(user.role === 'ADMIN' ? '/admin/dashboard' : '/staff/dashboard', request.url)
      );
    }

    if (pathname.startsWith('/admin') && user.role === 'STAFF') {
      return NextResponse.redirect(new URL('/staff/dashboard', request.url));
    }

    // Allow ADMIN to access /staff pages if needed, though they usually use /admin
    return NextResponse.next();
  } catch (error) {
    // Invalid or expired token
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('session');
    return response;
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
