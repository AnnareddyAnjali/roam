import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

const COOKIE_NAME = "rr_session";

export type UserRole =
  | "user"
  | "hotel_admin"
  | "receptionist"
  | "desk"
  | "seo_editor"
  | "admin";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "dev-only-change-in-production-rr-secret";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: number;
  email: string;
  fullName: string;
  role: UserRole;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return {
      userId: Number(payload.userId),
      email: String(payload.email),
      fullName: String(payload.fullName),
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireSeoOrAdmin(): Promise<SessionPayload | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (user.role === "admin" || user.role === "seo_editor") {
    return user;
  }
  return null;
}

export async function requireVendorOrAdmin(): Promise<SessionPayload | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (["admin", "hotel_admin", "receptionist", "desk"].includes(user.role)) {
    return user;
  }
  return null;
}

export { COOKIE_NAME };
