import { NextResponse } from "next/server";
import { z } from "zod";
import { queryDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const bookingSchema = z.object({
  hotel_id: z.number().int().positive(),
  room_id: z.number().int().positive(),
  guest_name: z.string().min(2),
  guest_email: z.string().email(),
  guest_phone: z.string().min(7),
  check_in_datetime: z.string(),
  check_out_datetime: z.string(),
  booking_type: z.enum(["hourly", "daily"]),
  coupon_code: z.string().optional().nullable(),
  discount_amount: z.number().optional(),
  total_price: z.number().positive(),
});

export async function GET(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (
    scope !== "mine" &&
    ["admin", "hotel_admin", "receptionist", "desk"].includes(session.role)
  ) {
    const rows = await queryDb(
      `SELECT b.*, h.name AS hotel_name, h.city, r.room_type
       FROM bookings b
       JOIN hotels h ON h.id = b.hotel_id
       JOIN rooms r ON r.id = b.room_id
       ORDER BY b.created_at DESC LIMIT 200`
    );
    return NextResponse.json({ bookings: rows });
  }

  const rows = await queryDb(
    `SELECT b.*, h.name AS hotel_name, h.city, h.slug AS hotel_slug, h.city_slug, r.room_type
     FROM bookings b
     JOIN hotels h ON h.id = b.hotel_id
     JOIN rooms r ON r.id = b.room_id
     WHERE b.user_id = $1 OR b.guest_email = $2
     ORDER BY b.created_at DESC`,
    [session.userId, session.email]
  );
  return NextResponse.json({ bookings: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentUser();
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid booking details" }, { status: 400 });
    }

    const code = `RR-${Date.now().toString(36).toUpperCase()}`;
    const rows = await queryDb(
      `INSERT INTO bookings (
        booking_code, user_id, hotel_id, room_id, guest_name, guest_email, guest_phone,
        check_in_datetime, check_out_datetime, booking_type, coupon_code, discount_amount,
        total_price, payment_status, booking_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'completed','confirmed')
      RETURNING id, booking_code, total_price, booking_status`,
      [
        code,
        session?.userId || null,
        parsed.data.hotel_id,
        parsed.data.room_id,
        parsed.data.guest_name,
        parsed.data.guest_email,
        parsed.data.guest_phone,
        parsed.data.check_in_datetime,
        parsed.data.check_out_datetime,
        parsed.data.booking_type,
        parsed.data.coupon_code || null,
        parsed.data.discount_amount || 0,
        parsed.data.total_price,
      ]
    );

    return NextResponse.json({ booking: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Booking error:", err);
    return NextResponse.json({ error: "Could not create booking" }, { status: 500 });
  }
}
