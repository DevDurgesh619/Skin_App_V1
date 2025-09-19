import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { prisma } from '@/lib/prisma';
export const runtime = 'nodejs';
interface JwtPayload {
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN';
  iat: number;
  exp: number;
}

const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set');
  }
  return new TextEncoder().encode(secret);
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('authToken')?.value;
  const authUrl = new URL('/auth', request.url);

  if (!token) {
    return NextResponse.redirect(authUrl);
  }

  try {
    const { payload } = await jwtVerify<JwtPayload>(token, getJwtSecretKey());
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });
    if (!user) {
      const response = NextResponse.redirect(authUrl);
      response.cookies.set('authToken', '', { maxAge: 0 }); 
      return response;
    }
    if (user.role === 'ADMIN' && !pathname.startsWith('/admin/dashboard')) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    if (pathname.startsWith('/admin') && user.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();

  } catch (err) {
    console.error('JWT Verification Error:', err);
    const response = NextResponse.redirect(authUrl);
    response.cookies.set('authToken', '', { maxAge: 0 });
    return response;
  }
}
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
  ],
};