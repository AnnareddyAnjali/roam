import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { getCurrentUser, requireVendorOrAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";

  if (all && ["admin", "hotel_admin", "receptionist", "desk"].includes(session.role)) {
    const rows = await queryDb(
      `SELECT t.*, u.full_name, u.email
       FROM support_tickets t
       LEFT JOIN users u ON u.id = t.user_id
       ORDER BY t.created_at DESC`
    );
    return NextResponse.json({ tickets: rows });
  }

  const rows = await queryDb(
    "SELECT * FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC",
    [session.userId]
  );
  return NextResponse.json({ tickets: rows });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  if (!body.subject || !body.message) {
    return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
  }

  const rows = await queryDb(
    `INSERT INTO support_tickets (user_id, booking_code, subject, message)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [session.userId, body.booking_code || null, body.subject, body.message]
  );
  return NextResponse.json({ ticket: rows[0] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const rows = await queryDb(
    `UPDATE support_tickets SET
      reply = COALESCE($1, reply),
      status = COALESCE($2, status),
      updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [body.reply ?? null, body.status ?? null, Number(body.id)]
  );
  return NextResponse.json({ ticket: rows[0] });
}
