import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as cookie from 'cookie';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required.' }, { status: 400 });
    }

    // 1. Find the user in the database
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ message: 'Invalid credentials.' }, { status: 401 }); // User not found
    }

    // 2. Compare the provided password with the stored hash
    const isPasswordValid = await bcrypt.compare(password, user.hashedPassword);
    if (!isPasswordValid) {
      return NextResponse.json({ message: 'Invalid credentials.' }, { status: 401 }); // Incorrect password
    }

    // 3. If credentials are valid, create a JWT
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: '7d', // Token expires in 7 days
      }
    );

    // 4. Set the JWT in a secure, httpOnly cookie
    const serializedCookie = cookie.serialize('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    const { hashedPassword, ...userWithoutPassword } = user;

    const response = NextResponse.json({
        message: "Signed in successfully.",
        user: userWithoutPassword
    });

    response.headers.set('Set-Cookie', serializedCookie);

    return response;

  } catch (error) {
    console.error('Sign-in error:', error);
    return NextResponse.json({ message: 'An error occurred during sign-in.' }, { status: 500 });
  }
}