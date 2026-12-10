import { NextResponse } from "next/server";
import { z } from "zod";
import { queryDb } from "@/lib/db";
import { hashPassword, signSessionToken, COOKIE_NAME } from "@/lib/auth";

const registerSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7).optional(),
  password: z.string().min(4),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await queryDb("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Email is already registered" }, { status: 409 });
    }

    const hash = await hashPassword(parsed.data.password);
    const rows = await queryDb<{
      id: number;
      full_name: string;
      email: string;
      role: "user";
    }>(
      `INSERT INTO users (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, 'user') RETURNING id, full_name, email, role`,
      [parsed.data.full_name, email, hash, parsed.data.phone || null]
    );

    const user = rows[0];
    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.full_name,
      role: "user",
    });

    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
