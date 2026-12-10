import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();

  const status = body.status;
  const publishedAt =
    status === "published" && !body.published_at
      ? new Date().toISOString()
      : body.published_at ?? null;

  const rows = await queryDb(
    `UPDATE blog_posts SET
      title = COALESCE($1, title),
      slug = COALESCE($2, slug),
      excerpt = COALESCE($3, excerpt),
      content = COALESCE($4, content),
      h1_title = COALESCE($5, h1_title),
      cover_image = COALESCE($6, cover_image),
      cover_alt = COALESCE($7, cover_alt),
      category = COALESCE($8, category),
      tags = COALESCE($9::jsonb, tags),
      internal_links = COALESCE($10::jsonb, internal_links),
      related_blog_ids = COALESCE($11::jsonb, related_blog_ids),
      status = COALESCE($12, status),
      publish_frequency = COALESCE($13, publish_frequency),
      scheduled_at = COALESCE($14, scheduled_at),
      published_at = COALESCE($15, published_at),
      meta_title = COALESCE($16, meta_title),
      meta_description = COALESCE($17, meta_description),
      canonical_url = COALESCE($18, canonical_url),
      is_indexed = COALESCE($19, is_indexed),
      updated_at = NOW()
    WHERE id = $20 RETURNING *`,
    [
      body.title ?? null,
      body.slug ? slugify(body.slug) : null,
      body.excerpt ?? null,
      body.content ?? null,
      body.h1_title ?? null,
      body.cover_image ?? null,
      body.cover_alt ?? null,
      body.category ?? null,
      body.tags ? JSON.stringify(body.tags) : null,
      body.internal_links ? JSON.stringify(body.internal_links) : null,
      body.related_blog_ids ? JSON.stringify(body.related_blog_ids) : null,
      status ?? null,
      body.publish_frequency ?? null,
      body.scheduled_at ?? null,
      publishedAt,
      body.meta_title ?? null,
      body.meta_description ?? null,
      body.canonical_url ?? null,
      typeof body.is_indexed === "boolean" ? body.is_indexed : null,
      Number(id),
    ]
  );

  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ blog: rows[0] });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await queryDb("DELETE FROM blog_posts WHERE id = $1", [Number(id)]);
  return NextResponse.json({ ok: true });
}
