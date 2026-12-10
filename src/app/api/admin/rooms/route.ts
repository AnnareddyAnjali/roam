import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hotelId = searchParams.get("hotel_id");
  const rows = hotelId
    ? await queryDb("SELECT * FROM rooms WHERE hotel_id = $1 ORDER BY id DESC", [Number(hotelId)])
    : await queryDb(
        "SELECT r.*, h.name AS hotel_name, h.city FROM rooms r JOIN hotels h ON h.id = r.hotel_id ORDER BY r.id DESC"
      );
  return NextResponse.json({ rooms: rows });
}

export async function POST(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await request.json();
  const rows = await queryDb(
    `INSERT INTO rooms (hotel_id, room_type, hourly_rate, daily_rate, rate_3h, rate_6h, rate_9h, rate_12h, rate_24h, child_rate, extra_guest_rate, max_occupancy, total_rooms_available)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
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
      Number(body.child_rate || 0),
      Number(body.extra_guest_rate || 0),
      Number(body.max_occupancy || 2),
      Number(body.total_rooms_available || 5),
    ]
  );
  await logAudit(admin, "room_created", { hotel_id: body.hotel_id, room_type: body.room_type });
  return NextResponse.json({ room: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  await queryDb("DELETE FROM rooms WHERE id = $1", [Number(searchParams.get("id"))]);
  return NextResponse.json({ ok: true });
}
