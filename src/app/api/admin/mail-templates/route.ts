import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const rows = await queryDb("SELECT * FROM mail_templates ORDER BY id ASC");
  return NextResponse.json({ templates: rows });
}

export async function PUT(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await request.json();
  const rows = await queryDb(
    `UPDATE mail_templates SET
      title = COALESCE($1, title),
      subject = COALESCE($2, subject),
      body_html = COALESCE($3, body_html),
      updated_at = NOW()
     WHERE slug = $4 RETURNING *`,
    [body.title ?? null, body.subject ?? null, body.body_html ?? null, body.slug]
  );
  await logAudit(admin, "mail_template_updated", { slug: body.slug });
  return NextResponse.json({ template: rows[0] });
}
