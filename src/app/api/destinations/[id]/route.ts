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
  const slug = body.slug ? slugify(body.slug) : undefined;

  const rows = await queryDb(
    `UPDATE destinations SET
      name = COALESCE($1, name),
      slug = COALESCE($2, slug),
      state = COALESCE($3, state),
      tagline = COALESCE($4, tagline),
      description = COALESCE($5, description),
      h1_title = COALESCE($6, h1_title),
      h2_subtitle = COALESCE($7, h2_subtitle),
      h3_highlights = COALESCE($8, h3_highlights),
      hero_image = COALESCE($9, hero_image),
      hero_image_alt = COALESCE($10, hero_image_alt),
      meta_title = COALESCE($11, meta_title),
      meta_description = COALESCE($12, meta_description),
      canonical_url = COALESCE($13, canonical_url),
      is_indexed = COALESCE($14, is_indexed),
      is_active = COALESCE($15, is_active),
      updated_at = NOW()
    WHERE id = $16 RETURNING *`,
    [
      body.name ?? null,
      slug ?? null,
      body.state ?? null,
      body.tagline ?? null,
      body.description ?? null,
      body.h1_title ?? null,
      body.h2_subtitle ?? null,
      body.h3_highlights ?? null,
      body.hero_image ?? null,
      body.hero_image_alt ?? null,
      body.meta_title ?? null,
      body.meta_description ?? null,
      body.canonical_url ?? null,
      typeof body.is_indexed === "boolean" ? body.is_indexed : null,
      typeof body.is_active === "boolean" ? body.is_active : null,
      Number(id),
    ]
  );

  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ destination: rows[0] });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await queryDb("DELETE FROM destinations WHERE id = $1", [Number(id)]);
  return NextResponse.json({ ok: true });
}
