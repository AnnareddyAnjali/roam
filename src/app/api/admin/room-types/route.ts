import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const rows = await queryDb("SELECT * FROM room_types ORDER BY name ASC");
  return NextResponse.json({ roomTypes: rows });
}

export async function POST(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await request.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const rows = await queryDb(
    `INSERT INTO room_types (name, description) VALUES ($1, $2)
     ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description RETURNING *`,
    [name, body.description || ""]
  );
  await logAudit(admin, "room_type_created", { name });
  return NextResponse.json({ roomType: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await queryDb("DELETE FROM room_types WHERE id = $1", [id]);
  await logAudit(admin, "room_type_deleted", { id });
  return NextResponse.json({ ok: true });
}
