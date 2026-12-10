import { NextResponse } from "next/server";
import { queryDb, slugify } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city");
  const q = searchParams.get("q");
  const includeInactive = searchParams.get("all") === "true";

  if (city) {
    const rows = await queryDb(
      "SELECT * FROM hotels WHERE city_slug = $1 AND is_active = TRUE ORDER BY rating DESC, id DESC",
      [slugify(city)]
    );
    return NextResponse.json({ hotels: rows });
  }

  if (q) {
    const rows = await queryDb(
      "SELECT * FROM hotels WHERE is_active = TRUE AND (name ILIKE $1 OR city ILIKE $1) ORDER BY rating DESC",
      [`%${q}%`]
    );
    return NextResponse.json({ hotels: rows });
  }

  const rows = includeInactive
    ? await queryDb(
        `SELECT h.*, u.full_name AS vendor_name
         FROM hotels h
         LEFT JOIN users u ON u.id = h.vendor_id
         ORDER BY h.id DESC`
      )
    : await queryDb("SELECT * FROM hotels WHERE is_active = TRUE ORDER BY id DESC");
  return NextResponse.json({ hotels: rows });
}

export async function POST(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const name = String(body.name || "").trim();
  const city = String(body.city || "").trim();
  const address = String(body.address || "").trim();

  if (!name || !city || !address) {
    return NextResponse.json(
      { error: "name, city, and address are required" },
      { status: 400 }
    );
  }

  const slug = slugify(body.slug || name);
  const citySlug = slugify(city);

  const rows = await queryDb<{ id: number }>(
    `INSERT INTO hotels (
      destination_id, vendor_id, owner_user_id, name, slug, city, city_slug, address, description,
      h1_title, h2_subtitle, h3_highlights, price_range, amenities, tags, labels, images,
      couple_friendly, local_id_accepted, offers_hourly, offers_overnight, is_featured,
      checkin_time, checkout_time, cancellation_policy, policies,
      contact_email, contact_mobile, google_map_link,
      commission_percentage, commission_hourly_percentage, commission_overnight_percentage,
      meta_title, meta_description, canonical_url, is_indexed, is_active
    ) VALUES (
      $1,$2,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$13::jsonb,$14::jsonb,$15::jsonb,
      $16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35
    )
    RETURNING *`,
    [
      body.destination_id || null,
      body.vendor_id ? Number(body.vendor_id) : null,
      name,
      slug,
      city,
      citySlug,
      address,
      body.description || "",
      body.h1_title || `${name} — ${city}`,
      body.h2_subtitle || null,
      body.h3_highlights || null,
      body.price_range || "₹999 - ₹4,999",
      JSON.stringify(Array.isArray(body.amenities) ? body.amenities : []),
      JSON.stringify(Array.isArray(body.labels) ? body.labels : []),
      JSON.stringify(Array.isArray(body.images) ? body.images : []),
      body.couple_friendly !== false,
      body.local_id_accepted !== false,
      body.offers_hourly !== false,
      body.offers_overnight !== false,
      Boolean(body.is_featured),
      body.checkin_time || "12:00 PM",
      body.checkout_time || "11:00 AM",
      body.cancellation_policy || null,
      body.policies || null,
      body.contact_email || null,
      body.contact_mobile || null,
      body.google_map_link || null,
      Number(body.commission_percentage ?? 15),
      Number(body.commission_hourly_percentage ?? 15),
      Number(body.commission_overnight_percentage ?? 15),
      body.meta_title || `${name} in ${city} | Roam & Rest`,
      body.meta_description || null,
      body.canonical_url || null,
      body.is_indexed !== false,
      body.is_active !== false,
    ]
  );

  if (rows[0]?.id) {
    await queryDb(
      `INSERT INTO rooms (hotel_id, room_type, hourly_rate, daily_rate, rate_3h, rate_6h, rate_9h, rate_12h, rate_24h, max_occupancy, total_rooms_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        rows[0].id,
        body.room_type || "Standard Room",
        Number(body.hourly_rate || 450),
        Number(body.daily_rate || 2999),
        Number(body.rate_3h || 1199),
        Number(body.rate_6h || 1799),
        Number(body.rate_9h || 2199),
        Number(body.rate_12h || 2499),
        Number(body.rate_24h || 2999),
        Number(body.max_occupancy || 2),
        Number(body.total_rooms_available || 5),
      ]
    );
  }

  await logAudit(user, "hotel_created", { name, city, slug });
  return NextResponse.json({ hotel: rows[0] }, { status: 201 });
}
