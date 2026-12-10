import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { getCurrentUser, requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await queryDb(
    `SELECT r.*, h.name AS hotel_name
     FROM reviews r
     JOIN hotels h ON h.id = r.hotel_id
     ORDER BY r.created_at DESC`
  );
  return NextResponse.json({ reviews: rows });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  const body = await request.json();

  if (!body.hotel_id || !body.comment || !body.rating) {
    return NextResponse.json({ error: "hotel_id, rating, and comment are required" }, { status: 400 });
  }

  const rows = await queryDb(
    `INSERT INTO reviews (hotel_id, user_id, author_name, rating, title, comment, is_approved)
     VALUES ($1, $2, $3, $4, $5, $6, TRUE) RETURNING *`,
    [
      Number(body.hotel_id),
      session?.userId || null,
      body.author_name || session?.fullName || "Guest",
      Math.min(5, Math.max(1, Number(body.rating))),
      body.title || null,
      String(body.comment),
    ]
  );

  return NextResponse.json({ review: rows[0] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const rows = await queryDb(
    `UPDATE reviews SET
      admin_reply = COALESCE($1, admin_reply),
      is_approved = COALESCE($2, is_approved)
     WHERE id = $3 RETURNING *`,
    [body.admin_reply ?? null, typeof body.is_approved === "boolean" ? body.is_approved : null, Number(body.id)]
  );
  return NextResponse.json({ review: rows[0] });
}

export async function DELETE(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  await queryDb("DELETE FROM reviews WHERE id = $1", [Number(searchParams.get("id"))]);
  return NextResponse.json({ ok: true });
}
