import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const [banners, promoBanners] = await Promise.all([
    queryDb("SELECT * FROM banners ORDER BY id DESC"),
    queryDb("SELECT * FROM promo_banners ORDER BY id DESC"),
  ]);
  return NextResponse.json({ banners, promoBanners });
}

export async function POST(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  if (body.kind === "promo") {
    const rows = await queryDb(
      `INSERT INTO promo_banners (title, image_path, image_alt, link, is_active)
       VALUES ($1, $2, $3, $4, TRUE) RETURNING *`,
      [body.title || "Promo", body.image_path, body.image_alt || "Promotion", body.link || "/hotels"]
    );
    return NextResponse.json({ promoBanner: rows[0] }, { status: 201 });
  }

  const rows = await queryDb(
    `INSERT INTO banners (heading1, heading2_highlight, description, image_path, image_alt, cta_link, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, TRUE) RETURNING *`,
    [
      body.heading1 || "Special Offer",
      body.heading2_highlight || "",
      body.description || "",
      body.image_path,
      body.image_alt || "Offer Banner",
      body.cta_link || "/hotels",
    ]
  );
  return NextResponse.json({ banner: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const kind = searchParams.get("kind");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  if (kind === "promo") {
    await queryDb("DELETE FROM promo_banners WHERE id = $1", [id]);
  } else {
    await queryDb("DELETE FROM banners WHERE id = $1", [id]);
  }
  return NextResponse.json({ ok: true });
}
