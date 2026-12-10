import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const rows = await queryDb("SELECT * FROM roles ORDER BY id ASC");
  return NextResponse.json({ roles: rows });
}

export async function POST(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await request.json();
  const name = String(body.name || "").trim();
  const slug = slugify(body.slug || name);
  if (!name) return NextResponse.json({ error: "Role name required" }, { status: 400 });

  const rows = await queryDb(
    `INSERT INTO roles (name, slug, description, permissions)
     VALUES ($1, $2, $3, $4::jsonb)
     ON CONFLICT (slug) DO UPDATE SET
       name = EXCLUDED.name,
       description = EXCLUDED.description,
       permissions = EXCLUDED.permissions
     RETURNING *`,
    [name, slug, body.description || "", JSON.stringify(Array.isArray(body.permissions) ? body.permissions : [])]
  );
  await logAudit(admin, "role_saved", { name, slug });
  return NextResponse.json({ role: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await queryDb("DELETE FROM roles WHERE id = $1 AND slug != 'admin'", [id]);
  await logAudit(admin, "role_deleted", { id });
  return NextResponse.json({ ok: true });
}
