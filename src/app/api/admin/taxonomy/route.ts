import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const rows = await queryDb("SELECT * FROM taxonomy ORDER BY type ASC, name ASC");
  return NextResponse.json({ items: rows });
}

export async function POST(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await request.json();
  const name = String(body.name || "").trim();
  const type = body.type === "label" ? "label" : "tag";
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

  const rows = await queryDb(
    `INSERT INTO taxonomy (type, name, slug, icon) VALUES ($1, $2, $3, $4) RETURNING *`,
    [type, name, slugify(name), body.icon || "check"]
  );
  await logAudit(admin, "taxonomy_created", { type, name });
  return NextResponse.json({ item: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await queryDb("DELETE FROM taxonomy WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
