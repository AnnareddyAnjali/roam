import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const isStaff = ["admin", "hotel_admin", "receptionist", "desk"].includes(session.role);

  if (!isStaff) {
    // Customer can only cancel their own booking
    const rows = await queryDb(
      `UPDATE bookings SET booking_status = 'cancelled'
       WHERE id = $1 AND (user_id = $2 OR guest_email = $3) RETURNING *`,
      [Number(id), session.userId, session.email]
    );
    if (!rows.length) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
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

  if (!rows.length) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  return NextResponse.json({ booking: rows[0] });
}
