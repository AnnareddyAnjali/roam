import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import {
  renderCustomerCancellationEmail,
  renderHotelCancellationEmail,
} from "@/lib/emailTemplates";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const isStaff = ["admin", "hotel_admin", "receptionist", "desk"].includes(session.role);

  const existingRows = await queryDb<{
    id: number;
    booking_code: string;
    guest_name: string;
    guest_email: string;
    check_in_datetime: string;
    check_out_datetime: string;
    total_price: number;
    payment_status: string;
    hotel_name: string;
    city: string;
    room_type: string;
  }>(
    `SELECT b.*, h.name AS hotel_name, h.city, r.room_type
     FROM bookings b
     JOIN hotels h ON h.id = b.hotel_id
     JOIN rooms r ON r.id = b.room_id
     WHERE b.id = $1 LIMIT 1`,
    [Number(id)]
  );
  const b = existingRows[0];
  if (!b) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

  if (!isStaff) {
    const rows = await queryDb(
      `UPDATE bookings SET booking_status = 'cancelled', payment_status = 'refunded', refund_amount = total_price
       WHERE id = $1 AND (user_id = $2 OR guest_email = $3) RETURNING *`,
      [Number(id), session.userId, session.email]
    );
    if (!rows.length) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    await sendEmail({
      to: b.guest_email,
      subject: `Booking Cancelled (${b.booking_code}) — Roam & Rest`,
      html: renderCustomerCancellationEmail({
        guestName: b.guest_name,
        bookingId: b.booking_code,
        hotelName: b.hotel_name,
        location: b.city,
        roomType: b.room_type,
        checkIn: new Date(b.check_in_datetime).toLocaleString("en-IN"),
        checkOut: new Date(b.check_out_datetime).toLocaleString("en-IN"),
        bookingAmount: b.total_price,
        amountPaid: b.total_price,
        cancellationCharge: 0,
        refundAmount: b.total_price,
        refundStatus: "Initiated",
        reason: body.reason || "Customer Requested Cancellation",
      }),
    });

    return NextResponse.json({ booking: rows[0] });
  }

  const rows = await queryDb(
    `UPDATE bookings SET
      booking_status = COALESCE($1, booking_status),
      payment_status = COALESCE($2, payment_status),
      refund_amount = COALESCE($3, refund_amount)
     WHERE id = $4 RETURNING *`,
    [
      body.booking_status ?? null,
      body.payment_status ?? null,
      body.refund_amount !== undefined ? Number(body.refund_amount) : null,
      Number(id),
    ]
  );

  if (body.booking_status === "cancelled" && b.guest_email) {
    await sendEmail({
      to: b.guest_email,
      subject: `Important: Booking Cancelled by Hotel (${b.booking_code}) — Roam & Rest`,
      html: renderHotelCancellationEmail({
        guestName: b.guest_name,
        bookingId: b.booking_code,
        hotelName: b.hotel_name,
        roomType: b.room_type,
        checkIn: new Date(b.check_in_datetime).toLocaleString("en-IN"),
        checkOut: new Date(b.check_out_datetime).toLocaleString("en-IN"),
        bookingAmount: b.total_price,
        amountPaid: b.total_price,
        refundAmount: body.refund_amount ?? b.total_price,
        refundStatus: "Initiated",
        reason: body.reason || "Operational Issue / Property Unavailable",
      }),
    });
  }

  return NextResponse.json({ booking: rows[0] });
}
