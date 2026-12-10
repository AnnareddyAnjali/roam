import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const rows = await queryDb<{
      id: number;
      code: string;
      discount_type: "percent" | "fixed";
      discount_value: number;
      min_booking_amount: number;
      is_active: boolean;
    }>(
      "SELECT * FROM coupons WHERE UPPER(code) = UPPER($1) AND is_active = TRUE LIMIT 1",
      [code.trim()]
    );
    if (!rows[0]) {
      return NextResponse.json({ error: "Invalid or expired coupon code" }, { status: 404 });
    }
    return NextResponse.json({ coupon: rows[0] });
  }

  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await queryDb("SELECT * FROM coupons ORDER BY id DESC");
  return NextResponse.json({ coupons: rows });
}

export async function POST(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const rows = await queryDb(
    `INSERT INTO coupons (code, discount_type, discount_value, min_booking_amount, is_active)
     VALUES (UPPER($1), $2, $3, $4, TRUE) RETURNING *`,
    [
      String(body.code || "").trim(),
      body.discount_type === "fixed" ? "fixed" : "percent",
      Number(body.discount_value || 10),
      Number(body.min_booking_amount || 0),
    ]
  );
  return NextResponse.json({ coupon: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await queryDb("DELETE FROM coupons WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
