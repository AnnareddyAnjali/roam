import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const rows = await queryDb("SELECT * FROM experiences ORDER BY id DESC");
  return NextResponse.json({ experiences: rows });
}

export async function POST(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title is required" }, { status: 400 });

  const slug = slugify(body.slug || title);
  const rows = await queryDb(
    `INSERT INTO experiences (
      title, slug, city, price, duration, short_description, description,
      image_path, image_alt, meta_title, meta_description, is_active
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,TRUE) RETURNING *`,
    [
      title,
      slug,
      body.city || "Goa",
      Number(body.price || 1499),
      body.duration || "6 Hours",
      body.short_description || "",
      body.description || "",
      body.image_path || null,
      body.image_alt || title,
      body.meta_title || `${title} | Roam & Rest Experiences`,
      body.meta_description || body.short_description || "",
    ]
  );
  return NextResponse.json({ experience: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await queryDb("DELETE FROM experiences WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
