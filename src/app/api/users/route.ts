import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { hashPassword, requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const rows = await queryDb(
    "SELECT id, full_name, email, phone, role, is_active, created_at FROM users ORDER BY id DESC"
  );
  return NextResponse.json({ users: rows });
}

export async function POST(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json();
  const hash = await hashPassword(body.password || "roam123");
  const rows = await queryDb(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, full_name, email, phone, role, is_active`,
    [
      body.full_name,
      String(body.email).toLowerCase(),
      hash,
      body.phone || null,
      body.role || "user",
    ]
  );
  return NextResponse.json({ user: rows[0] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json();
  const rows = await queryDb(
    `UPDATE users SET
      role = COALESCE($1, role),
      is_active = COALESCE($2, is_active)
     WHERE id = $3 RETURNING id, full_name, email, phone, role, is_active`,
    [body.role ?? null, typeof body.is_active === "boolean" ? body.is_active : null, Number(body.id)]
  );
  return NextResponse.json({ user: rows[0] });
}
