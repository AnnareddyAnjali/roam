import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "true";

  if (includeAll) {
    const user = await requireSeoOrAdmin();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const rows = await queryDb("SELECT * FROM blog_posts ORDER BY created_at DESC");
    return NextResponse.json({ blogs: rows });
  }

  // Publicly visible: published OR scheduled whose scheduled_at <= NOW()
  const rows = await queryDb(
    `SELECT * FROM blog_posts
     WHERE status = 'published'
        OR (status = 'scheduled' AND scheduled_at <= NOW())
     ORDER BY COALESCE(published_at, scheduled_at, created_at) DESC`
  );
  return NextResponse.json({ blogs: rows });
}

export async function POST(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  if (!title || !content) {
    return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
  }

  const slug = slugify(body.slug || title);
  const status = ["draft", "scheduled", "published"].includes(body.status)
    ? body.status
    : "draft";
  const publishFrequency = ["once", "daily", "weekly"].includes(body.publish_frequency)
    ? body.publish_frequency
    : "once";

  const publishedAt =
    status === "published" ? body.published_at || new Date().toISOString() : null;

  const rows = await queryDb(
    `INSERT INTO blog_posts (
      title, slug, excerpt, content, h1_title, h2_headings, h3_headings,
      cover_image, cover_alt, category, tags, internal_links, related_blog_ids,
      status, publish_frequency, scheduled_at, published_at,
      meta_title, meta_description, canonical_url, is_indexed, author_name
    ) VALUES (
      $1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11::jsonb,$12::jsonb,$13::jsonb,
      $14,$15,$16,$17,$18,$19,$20,$21,$22
    ) RETURNING *`,
    [
      title,
      slug,
      body.excerpt || null,
      content,
      body.h1_title || title,
      JSON.stringify(Array.isArray(body.h2_headings) ? body.h2_headings : []),
      JSON.stringify(Array.isArray(body.h3_headings) ? body.h3_headings : []),
      body.cover_image || null,
      body.cover_alt || title,
      body.category || "Travel Guides",
      JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
      JSON.stringify(Array.isArray(body.internal_links) ? body.internal_links : []),
      JSON.stringify(Array.isArray(body.related_blog_ids) ? body.related_blog_ids : []),
      status,
      publishFrequency,
      body.scheduled_at || null,
      publishedAt,
      body.meta_title || `${title} | Roam & Rest Blog`,
      body.meta_description || body.excerpt || null,
      body.canonical_url || null,
      body.is_indexed !== false,
      body.author_name || user.fullName,
    ]
  );

  return NextResponse.json({ blog: rows[0] }, { status: 201 });
}
