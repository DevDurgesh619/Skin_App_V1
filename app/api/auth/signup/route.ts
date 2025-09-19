import { NextRequest, NextResponse } from 'next/server';
import {  Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, adminSecretKey } = body;

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists." }, { status: 409 });
    }

    let userRole: Role = Role.USER;

    // Check for the admin secret key to assign ADMIN role
    if (adminSecretKey) {
      if (adminSecretKey === process.env.ADMIN_SECRET_KEY) {
        userRole = Role.ADMIN;
      } else {
        // The provided key is incorrect, reject the request
        return NextResponse.json({ message: "Invalid Admin Secret Key." }, { status: 401 });
      }
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the new user in the database
    const newUser = await prisma.user.create({
      data: {
        email,
        hashedPassword,
        role: userRole, // Set the role based on the logic above
      },
    });

    // Don't send the password back in the response
    const { hashedPassword: _, ...userWithoutPassword } = newUser;

    return NextResponse.json(userWithoutPassword, { status: 201 });

  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ message: "An error occurred during sign-up." }, { status: 500 });
  }
}