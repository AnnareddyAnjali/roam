import { NextResponse } from "next/server";
import { z } from "zod";
import { queryDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import { SITE_URL } from "@/lib/seo";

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
  gst_required: z.boolean().optional(),
  company_name: z.string().optional().nullable(),
  gst_number: z.string().optional().nullable(),
  payment_mode: z.string().optional(),
  terms_accepted: z.boolean().optional(),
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
    const paymentStatus = parsed.data.payment_mode === "pay_at_hotel" ? "pending" : "completed";

    const rows = await queryDb(
      `INSERT INTO bookings (
        booking_code, user_id, hotel_id, room_id, guest_name, guest_email, guest_phone,
        check_in_datetime, check_out_datetime, booking_type, coupon_code, discount_amount,
        total_price, gst_required, company_name, gst_number, payment_mode, terms_accepted,
        payment_status, booking_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,'confirmed')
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
        Boolean(parsed.data.gst_required),
        parsed.data.company_name || null,
        parsed.data.gst_number || null,
        parsed.data.payment_mode || "full",
        parsed.data.terms_accepted !== false,
        paymentStatus,
      ]
    );

    const hotels = await queryDb<{ name: string }>(
      "SELECT name FROM hotels WHERE id = $1 LIMIT 1",
      [parsed.data.hotel_id]
    );
    const hotelName = hotels[0]?.name || "Your Hotel";

    // Auto-send confirmation email with Voucher & Invoice links
    await sendEmail({
      to: parsed.data.guest_email,
      subject: `Booking Confirmed (${code}) — Roam & Rest`,
      html: `
        <h2>Booking Confirmed!</h2>
        <p>Dear ${parsed.data.guest_name},</p>
        <p>Your stay at <strong>${hotelName}</strong> is confirmed.</p>
        <p><strong>Booking Code:</strong> ${code}<br/>
        <strong>Total Amount:</strong> ₹${parsed.data.total_price}</p>
        <p>
          <a href="${SITE_URL}/voucher/${code}">Download Booking Voucher</a> |
          <a href="${SITE_URL}/invoice/${code}">Download GST Invoice</a>
        </p>
      `,
    });

    return NextResponse.json({ booking: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Booking error:", err);
    return NextResponse.json({ error: "Could not create booking" }, { status: 500 });
  }
}
