import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireVendorOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(request: Request) {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const hotelId = searchParams.get("hotel_id");

  if (staff.role === "admin") {
    const query = hotelId
      ? `SELECT i.*, h.name AS hotel_name, r.room_type
         FROM inventory i
         JOIN hotels h ON h.id = i.hotel_id
         JOIN rooms r ON r.id = i.room_id
         WHERE i.hotel_id = $1
         ORDER BY i.date ASC`
      : `SELECT i.*, h.name AS hotel_name, r.room_type
         FROM inventory i
         JOIN hotels h ON h.id = i.hotel_id
         JOIN rooms r ON r.id = i.room_id
         ORDER BY i.date DESC LIMIT 200`;
    const rows = await queryDb(query, hotelId ? [Number(hotelId)] : []);
    return NextResponse.json({ inventory: rows });
  }

  // Vendor sees only assigned hotels
  const rows = await queryDb(
    `SELECT i.*, h.name AS hotel_name, r.room_type
     FROM inventory i
     JOIN hotels h ON h.id = i.hotel_id
     JOIN rooms r ON r.id = i.room_id
     WHERE (h.vendor_id = $1 OR h.owner_user_id = $1)
     ORDER BY i.date ASC LIMIT 200`,
    [staff.userId]
  );
  return NextResponse.json({ inventory: rows });
}

export async function POST(request: Request) {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  if (!body.hotel_id || !body.room_id || !body.date) {
    return NextResponse.json({ error: "hotel_id, room_id, and date required" }, { status: 400 });
  }

  if (staff.role !== "admin") {
    const owned = await queryDb(
      "SELECT id FROM hotels WHERE id = $1 AND (vendor_id = $2 OR owner_user_id = $2)",
      [Number(body.hotel_id), staff.userId]
    );
    if (owned.length === 0) {
      return NextResponse.json({ error: "Not assigned to this property" }, { status: 403 });
    }
  }

  const rows = await queryDb(
    `INSERT INTO inventory (hotel_id, room_id, date, total_rooms, is_blocked, price_override)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (room_id, date) DO UPDATE SET
       total_rooms = EXCLUDED.total_rooms,
       is_blocked = EXCLUDED.is_blocked,
       price_override = EXCLUDED.price_override
     RETURNING *`,
    [
      Number(body.hotel_id),
      Number(body.room_id),
      body.date,
      Number(body.total_rooms ?? 5),
      Boolean(body.is_blocked),
      body.price_override ? Number(body.price_override) : null,
    ]
  );
  await logAudit(staff, "inventory_updated", {
    hotel_id: body.hotel_id,
    room_id: body.room_id,
    date: body.date,
    is_blocked: Boolean(body.is_blocked),
  });
  return NextResponse.json({ item: rows[0] }, { status: 201 });
}
