import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await queryDb("SELECT * FROM redirects ORDER BY id DESC");
  return NextResponse.json({ redirects: rows });
}

export async function POST(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const source = String(body.source_path || "").trim();
  const destination = String(body.destination_path || "").trim();
  if (!source.startsWith("/") || !destination) {
    return NextResponse.json(
      { error: "source_path (starting with /) and destination_path are required" },
      { status: 400 }
    );
  }

  const statusCode = body.status_code === 302 ? 302 : 301;

  const rows = await queryDb(
    `INSERT INTO redirects (source_path, destination_path, status_code, is_active)
     VALUES ($1, $2, $3, TRUE)
     ON CONFLICT (source_path) DO UPDATE SET
       destination_path = EXCLUDED.destination_path,
       status_code = EXCLUDED.status_code,
       is_active = TRUE
     RETURNING *`,
    [source, destination, statusCode]
  );

  return NextResponse.json({ redirect: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  await queryDb("DELETE FROM redirects WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
