import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await queryDb(
    "SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = $1 LIMIT 1",
    [session.userId]
  );
  return NextResponse.json({ profile: rows[0] || null });
}

export async function PATCH(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const rows = await queryDb(
    `UPDATE users SET
      full_name = COALESCE($1, full_name),
      phone = COALESCE($2, phone)
     WHERE id = $3 RETURNING id, full_name, email, phone, role`,
    [body.full_name ?? null, body.phone ?? null, session.userId]
  );
  return NextResponse.json({ profile: rows[0] });
}
