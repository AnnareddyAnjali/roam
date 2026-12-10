import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const rows = await queryDb(
    "SELECT * FROM destinations ORDER BY display_order ASC, name ASC"
  );
  return NextResponse.json({ destinations: rows });
}

export async function POST(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const slug = slugify(body.slug || name);
  const rows = await queryDb(
    `INSERT INTO destinations (
      name, slug, state, country, tagline, description,
      h1_title, h2_subtitle, h3_highlights,
      hero_image, hero_image_alt, meta_title, meta_description,
      canonical_url, is_indexed, is_active, display_order
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
    RETURNING *`,
    [
      name,
      slug,
      body.state || null,
      body.country || "India",
      body.tagline || null,
      body.description || null,
      body.h1_title || `Hotels in ${name}`,
      body.h2_subtitle || null,
      body.h3_highlights || null,
      body.hero_image || null,
      body.hero_image_alt || `Hotels in ${name}`,
      body.meta_title || `Hotels in ${name} | Roam & Rest`,
      body.meta_description || null,
      body.canonical_url || null,
      body.is_indexed !== false,
      body.is_active !== false,
      Number(body.display_order || 0),
    ]
  );

  return NextResponse.json({ destination: rows[0] }, { status: 201 });
}
