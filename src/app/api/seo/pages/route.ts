import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await queryDb("SELECT * FROM seo_pages ORDER BY id ASC");
  return NextResponse.json({ pages: rows });
}

export async function PUT(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  if (!body.page_key) {
    return NextResponse.json({ error: "page_key is required" }, { status: 400 });
  }

  const rows = await queryDb(
    `INSERT INTO seo_pages (
      page_key, route_path, page_name, h1_title, h2_headings, h3_headings,
      body_content, meta_title, meta_description, canonical_url,
      og_image, og_image_alt, is_indexed, include_in_sitemap, updated_at
    ) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10,$11,$12,$13,$14,NOW())
    ON CONFLICT (page_key) DO UPDATE SET
      route_path = EXCLUDED.route_path,
      page_name = EXCLUDED.page_name,
      h1_title = EXCLUDED.h1_title,
      h2_headings = EXCLUDED.h2_headings,
      h3_headings = EXCLUDED.h3_headings,
      body_content = EXCLUDED.body_content,
      meta_title = EXCLUDED.meta_title,
      meta_description = EXCLUDED.meta_description,
      canonical_url = EXCLUDED.canonical_url,
      og_image = EXCLUDED.og_image,
      og_image_alt = EXCLUDED.og_image_alt,
      is_indexed = EXCLUDED.is_indexed,
      include_in_sitemap = EXCLUDED.include_in_sitemap,
      updated_at = NOW()
    RETURNING *`,
    [
      body.page_key,
      body.route_path || "/",
      body.page_name || body.page_key,
      body.h1_title || null,
      JSON.stringify(Array.isArray(body.h2_headings) ? body.h2_headings : []),
      JSON.stringify(Array.isArray(body.h3_headings) ? body.h3_headings : []),
      body.body_content || null,
      body.meta_title || null,
      body.meta_description || null,
      body.canonical_url || null,
      body.og_image || null,
      body.og_image_alt || null,
      body.is_indexed !== false,
      body.include_in_sitemap !== false,
    ]
  );

  return NextResponse.json({ page: rows[0] });
}
