import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { hashPassword, requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [vendors, partners, hotels] = await Promise.all([
    queryDb(
      `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.is_active, u.created_at,
        COUNT(DISTINCT h.id) AS assigned_properties
       FROM users u
       LEFT JOIN hotels h ON h.vendor_id = u.id OR h.owner_user_id = u.id
       WHERE u.role IN ('hotel_admin', 'receptionist', 'desk')
       GROUP BY u.id
       ORDER BY u.id DESC`
    ),
    queryDb("SELECT * FROM partner_registrations ORDER BY created_at DESC"),
    queryDb("SELECT id, name, city, vendor_id, owner_user_id FROM hotels ORDER BY name ASC"),
  ]);

  return NextResponse.json({ vendors, partners, hotels });
}

export async function POST(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const fullName = String(body.full_name || "").trim();
  if (!email || !fullName) {
    return NextResponse.json({ error: "full_name and email are required" }, { status: 400 });
  }

  const hash = await hashPassword(body.password || "vendor123");
  const role = ["hotel_admin", "receptionist", "desk"].includes(body.role)
    ? body.role
    : "hotel_admin";

  const rows = await queryDb<{ id: number }>(
    `INSERT INTO users (full_name, email, password_hash, phone, role, is_active)
     VALUES ($1, $2, $3, $4, $5, TRUE)
     ON CONFLICT (email) DO UPDATE SET
       full_name = EXCLUDED.full_name,
       role = EXCLUDED.role,
       is_active = TRUE
     RETURNING id, full_name, email, phone, role, is_active`,
    [fullName, email, hash, body.phone || null, role]
  );

  // If approving a partner registration, update status & optionally assign property
  if (body.partner_registration_id) {
    await queryDb(
      "UPDATE partner_registrations SET status = 'approved' WHERE id = $1",
      [Number(body.partner_registration_id)]
    );
  }
  if (body.assign_hotel_id && rows[0]?.id) {
    await queryDb(
      "UPDATE hotels SET vendor_id = $1, owner_user_id = $1 WHERE id = $2",
      [rows[0].id, Number(body.assign_hotel_id)]
    );
  }

  await logAudit(admin, "vendor_created_or_approved", { email, role });
  return NextResponse.json({ vendor: rows[0] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json();

  if (body.action === "assign_property") {
    await queryDb(
      "UPDATE hotels SET vendor_id = $1, owner_user_id = $1 WHERE id = $2",
      [body.vendor_id ? Number(body.vendor_id) : null, Number(body.hotel_id)]
    );
    await logAudit(admin, "property_assigned_to_vendor", {
      vendor_id: body.vendor_id,
      hotel_id: body.hotel_id,
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "partner_status") {
    await queryDb("UPDATE partner_registrations SET status = $1 WHERE id = $2", [
      body.status,
      Number(body.partner_id),
    ]);
    await logAudit(admin, "partner_registration_status", {
      partner_id: body.partner_id,
      status: body.status,
    });
    return NextResponse.json({ ok: true });
  }

  if (body.vendor_id) {
    await queryDb(
      `UPDATE users SET
        is_active = COALESCE($1, is_active),
        role = COALESCE($2, role)
       WHERE id = $3`,
      [
        typeof body.is_active === "boolean" ? body.is_active : null,
        body.role ?? null,
        Number(body.vendor_id),
      ]
    );
    await logAudit(admin, "vendor_updated", {
      vendor_id: body.vendor_id,
      is_active: body.is_active,
      role: body.role,
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
