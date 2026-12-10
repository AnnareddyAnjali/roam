import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();

  const rows = await queryDb(
    `UPDATE hotels SET
      name = COALESCE($1, name),
      slug = COALESCE($2, slug),
      city = COALESCE($3, city),
      city_slug = COALESCE($4, city_slug),
      address = COALESCE($5, address),
      description = COALESCE($6, description),
      h1_title = COALESCE($7, h1_title),
      h2_subtitle = COALESCE($8, h2_subtitle),
      h3_highlights = COALESCE($9, h3_highlights),
      price_range = COALESCE($10, price_range),
      amenities = COALESCE($11::jsonb, amenities),
      labels = COALESCE($12::jsonb, labels),
      images = COALESCE($13::jsonb, images),
      couple_friendly = COALESCE($14, couple_friendly),
      local_id_accepted = COALESCE($15, local_id_accepted),
      offers_hourly = COALESCE($16, offers_hourly),
      offers_overnight = COALESCE($17, offers_overnight),
      is_featured = COALESCE($18, is_featured),
      checkin_time = COALESCE($19, checkin_time),
      checkout_time = COALESCE($20, checkout_time),
      cancellation_policy = COALESCE($21, cancellation_policy),
      policies = COALESCE($22, policies),
      contact_email = COALESCE($23, contact_email),
      contact_mobile = COALESCE($24, contact_mobile),
      google_map_link = COALESCE($25, google_map_link),
      commission_hourly_percentage = COALESCE($26, commission_hourly_percentage),
      commission_overnight_percentage = COALESCE($27, commission_overnight_percentage),
      vendor_id = COALESCE($28, vendor_id),
      meta_title = COALESCE($29, meta_title),
      meta_description = COALESCE($30, meta_description),
      canonical_url = COALESCE($31, canonical_url),
      is_indexed = COALESCE($32, is_indexed),
      is_active = COALESCE($33, is_active),
      updated_at = NOW()
    WHERE id = $34 RETURNING *`,
    [
      body.name ?? null,
      body.slug ? slugify(body.slug) : null,
      body.city ?? null,
      body.city ? slugify(body.city) : null,
      body.address ?? null,
      body.description ?? null,
      body.h1_title ?? null,
      body.h2_subtitle ?? null,
      body.h3_highlights ?? null,
      body.price_range ?? null,
      body.amenities ? JSON.stringify(body.amenities) : null,
      body.labels ? JSON.stringify(body.labels) : null,
      body.images ? JSON.stringify(body.images) : null,
      typeof body.couple_friendly === "boolean" ? body.couple_friendly : null,
      typeof body.local_id_accepted === "boolean" ? body.local_id_accepted : null,
      typeof body.offers_hourly === "boolean" ? body.offers_hourly : null,
      typeof body.offers_overnight === "boolean" ? body.offers_overnight : null,
      typeof body.is_featured === "boolean" ? body.is_featured : null,
      body.checkin_time ?? null,
      body.checkout_time ?? null,
      body.cancellation_policy ?? null,
      body.policies ?? null,
      body.contact_email ?? null,
      body.contact_mobile ?? null,
      body.google_map_link ?? null,
      body.commission_hourly_percentage !== undefined ? Number(body.commission_hourly_percentage) : null,
      body.commission_overnight_percentage !== undefined ? Number(body.commission_overnight_percentage) : null,
      body.vendor_id !== undefined ? (body.vendor_id ? Number(body.vendor_id) : null) : null,
      body.meta_title ?? null,
      body.meta_description ?? null,
      body.canonical_url ?? null,
      typeof body.is_indexed === "boolean" ? body.is_indexed : null,
      typeof body.is_active === "boolean" ? body.is_active : null,
      Number(id),
    ]
  );

  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await logAudit(user, "hotel_updated", { hotel_id: id });
  return NextResponse.json({ hotel: rows[0] });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await queryDb("DELETE FROM hotels WHERE id = $1", [Number(id)]);
  await logAudit(user, "hotel_deleted", { hotel_id: id });
  return NextResponse.json({ ok: true });
}
