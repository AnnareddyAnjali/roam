import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireVendorOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isAdmin = staff.role === "admin";
  const hotelFilter = isAdmin
    ? ""
    : "WHERE (h.vendor_id = $1 OR h.owner_user_id = $1)";
  const params = isAdmin ? [] : [staff.userId];

  const [properties, bookings, reviews, rooms] = await Promise.all([
    queryDb<{
      id: number;
      name: string;
      city: string;
      address: string;
      rating: number;
      is_active: boolean;
      commission_percentage: number;
      amenities: string[];
      checkin_time: string;
      checkout_time: string;
      policies: string | null;
      cancellation_policy: string | null;
      contact_email: string | null;
      contact_mobile: string | null;
    }>(
      `SELECT h.* FROM hotels h ${hotelFilter} ORDER BY h.id DESC`,
      params
    ),
    queryDb<{
      id: number;
      booking_code: string;
      hotel_id: number;
      hotel_name: string;
      room_type: string;
      guest_name: string;
      guest_email: string;
      guest_phone: string;
      booking_type: string;
      check_in_datetime: string;
      check_out_datetime: string;
      total_price: number;
      commission_amount: number;
      payment_status: string;
      booking_status: string;
    }>(
      `SELECT b.*, h.name AS hotel_name, r.room_type
       FROM bookings b
       JOIN hotels h ON h.id = b.hotel_id
       JOIN rooms r ON r.id = b.room_id
       ${hotelFilter}
       ORDER BY b.created_at DESC LIMIT 200`,
      params
    ),
    queryDb<{
      id: number;
      hotel_id: number;
      hotel_name: string;
      author_name: string;
      rating: number;
      title: string | null;
      comment: string;
      admin_reply: string | null;
      created_at: string;
    }>(
      `SELECT rv.*, h.name AS hotel_name
       FROM reviews rv
       JOIN hotels h ON h.id = rv.hotel_id
       ${hotelFilter}
       ORDER BY rv.created_at DESC`,
      params
    ),
    queryDb<{
      id: number;
      hotel_id: number;
      hotel_name: string;
      room_type: string;
      hourly_rate: number;
      daily_rate: number;
      rate_3h: number | null;
      rate_6h: number | null;
      rate_9h: number | null;
      rate_12h: number | null;
      rate_24h: number | null;
      max_occupancy: number;
      total_rooms_available: number;
    }>(
      `SELECT r.*, h.name AS hotel_name
       FROM rooms r
       JOIN hotels h ON h.id = r.hotel_id
       ${hotelFilter}
       ORDER BY r.id DESC`,
      params
    ),
  ]);

  const completedBookings = bookings.filter((b) => b.payment_status === "completed");
  const grossRevenue = completedBookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0);
  const commission = completedBookings.reduce(
    (sum, b) => sum + Number(b.commission_amount || Number(b.total_price || 0) * 0.15),
    0
  );
  const netEarnings = Math.max(0, grossRevenue - commission);
  const upcomingCheckins = bookings.filter((b) => b.booking_status === "confirmed").length;
  const avgRating =
    properties.length > 0
      ? (properties.reduce((s, p) => s + Number(p.rating || 4.5), 0) / properties.length).toFixed(2)
      : "4.5";

  return NextResponse.json({
    stats: {
      totalProperties: properties.length,
      totalBookings: bookings.length,
      upcomingCheckins,
      grossRevenue,
      commission,
      netEarnings,
      avgRating,
    },
    properties,
    bookings,
    reviews,
    rooms,
  });
}

export async function PATCH(request: Request) {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();

  // Update assigned property details
  if (body.kind === "property" && body.hotel_id) {
    if (staff.role !== "admin") {
      const check = await queryDb(
        "SELECT id FROM hotels WHERE id = $1 AND (vendor_id = $2 OR owner_user_id = $2)",
        [Number(body.hotel_id), staff.userId]
      );
      if (check.length === 0) {
        return NextResponse.json({ error: "Property not assigned to you" }, { status: 403 });
      }
    }

    const rows = await queryDb(
      `UPDATE hotels SET
        description = COALESCE($1, description),
        address = COALESCE($2, address),
        contact_email = COALESCE($3, contact_email),
        contact_mobile = COALESCE($4, contact_mobile),
        checkin_time = COALESCE($5, checkin_time),
        checkout_time = COALESCE($6, checkout_time),
        policies = COALESCE($7, policies),
        cancellation_policy = COALESCE($8, cancellation_policy),
        amenities = COALESCE($9::jsonb, amenities),
        updated_at = NOW()
       WHERE id = $10 RETURNING *`,
      [
        body.description ?? null,
        body.address ?? null,
        body.contact_email ?? null,
        body.contact_mobile ?? null,
        body.checkin_time ?? null,
        body.checkout_time ?? null,
        body.policies ?? null,
        body.cancellation_policy ?? null,
        body.amenities ? JSON.stringify(body.amenities) : null,
        Number(body.hotel_id),
      ]
    );
    await logAudit(staff, "vendor_property_updated", { hotel_id: body.hotel_id });
    return NextResponse.json({ property: rows[0] });
  }

  // Update or create room for assigned property
  if (body.kind === "room" && body.hotel_id) {
    if (staff.role !== "admin") {
      const check = await queryDb(
        "SELECT id FROM hotels WHERE id = $1 AND (vendor_id = $2 OR owner_user_id = $2)",
        [Number(body.hotel_id), staff.userId]
      );
      if (check.length === 0) {
        return NextResponse.json({ error: "Property not assigned to you" }, { status: 403 });
      }
    }

    if (body.room_id) {
      const rows = await queryDb(
        `UPDATE rooms SET
          room_type = COALESCE($1, room_type),
          hourly_rate = COALESCE($2, hourly_rate),
          daily_rate = COALESCE($3, daily_rate),
          rate_3h = COALESCE($4, rate_3h),
          rate_6h = COALESCE($5, rate_6h),
          rate_9h = COALESCE($6, rate_9h),
          rate_12h = COALESCE($7, rate_12h),
          rate_24h = COALESCE($8, rate_24h),
          max_occupancy = COALESCE($9, max_occupancy),
          total_rooms_available = COALESCE($10, total_rooms_available)
         WHERE id = $11 AND hotel_id = $12 RETURNING *`,
        [
          body.room_type ?? null,
          body.hourly_rate !== undefined ? Number(body.hourly_rate) : null,
          body.daily_rate !== undefined ? Number(body.daily_rate) : null,
          body.rate_3h !== undefined ? Number(body.rate_3h) : null,
          body.rate_6h !== undefined ? Number(body.rate_6h) : null,
          body.rate_9h !== undefined ? Number(body.rate_9h) : null,
          body.rate_12h !== undefined ? Number(body.rate_12h) : null,
          body.rate_24h !== undefined ? Number(body.rate_24h) : null,
          body.max_occupancy !== undefined ? Number(body.max_occupancy) : null,
          body.total_rooms_available !== undefined ? Number(body.total_rooms_available) : null,
          Number(body.room_id),
          Number(body.hotel_id),
        ]
      );
      await logAudit(staff, "vendor_room_updated", { room_id: body.room_id });
      return NextResponse.json({ room: rows[0] });
    } else {
      const rows = await queryDb(
        `INSERT INTO rooms (hotel_id, room_type, hourly_rate, daily_rate, rate_3h, rate_6h, rate_9h, rate_12h, rate_24h, max_occupancy, total_rooms_available)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
          Number(body.hotel_id),
          body.room_type || "Standard Room",
          Number(body.hourly_rate || 450),
          Number(body.daily_rate || 2999),
          body.rate_3h ? Number(body.rate_3h) : null,
          body.rate_6h ? Number(body.rate_6h) : null,
          body.rate_9h ? Number(body.rate_9h) : null,
          body.rate_12h ? Number(body.rate_12h) : null,
          body.rate_24h ? Number(body.rate_24h) : null,
          Number(body.max_occupancy || 2),
          Number(body.total_rooms_available || 5),
        ]
      );
      await logAudit(staff, "vendor_room_created", { hotel_id: body.hotel_id });
      return NextResponse.json({ room: rows[0] }, { status: 201 });
    }
  }

  // Reply to review for assigned property
  if (body.kind === "review_reply" && body.review_id) {
    const rows = await queryDb(
      `UPDATE reviews SET admin_reply = $1 WHERE id = $2 RETURNING *`,
      [String(body.reply || ""), Number(body.review_id)]
    );
    await logAudit(staff, "vendor_review_replied", { review_id: body.review_id });
    return NextResponse.json({ review: rows[0] });
  }

  return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
}
