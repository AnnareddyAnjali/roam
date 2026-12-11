import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireVendorOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/mailer";

export async function GET() {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (staff.role === "admin") {
    const rows = await queryDb("SELECT * FROM vendor_requests ORDER BY created_at DESC LIMIT 200");
    return NextResponse.json({ requests: rows });
  }

  const rows = await queryDb(
    "SELECT * FROM vendor_requests WHERE vendor_id = $1 ORDER BY created_at DESC LIMIT 100",
    [staff.userId]
  );
  return NextResponse.json({ requests: rows });
}

export async function POST(request: Request) {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const rows = await queryDb(
    `INSERT INTO vendor_requests (
      vendor_id, vendor_name, vendor_email, hotel_id, hotel_name,
      request_type, title, payload, vendor_message, status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,'pending') RETURNING *`,
    [
      staff.userId,
      staff.fullName,
      staff.email,
      body.hotel_id ? Number(body.hotel_id) : null,
      body.hotel_name || null,
      body.request_type || "general_message",
      body.title || "Vendor Request",
      JSON.stringify(body.payload || {}),
      body.vendor_message || "",
    ]
  );

  await logAudit(staff, "vendor_request_submitted", { title: body.title, type: body.request_type });
  return NextResponse.json({ request: rows[0] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const staff = await requireVendorOrAdmin();
  if (!staff || staff.role !== "admin") {
    return NextResponse.json({ error: "Only Admin can accept or reject vendor requests" }, { status: 403 });
  }

  const body = await request.json();
  const id = Number(body.id);
  const status = body.status === "accepted" ? "accepted" : "rejected";
  const adminReply = String(body.admin_reply || "");

  const existing = await queryDb<{
    id: number;
    vendor_email: string | null;
    vendor_name: string | null;
    hotel_id: number | null;
    request_type: string;
    title: string;
    payload: Record<string, unknown>;
  }>("SELECT * FROM vendor_requests WHERE id = $1 LIMIT 1", [id]);

  const reqRow = existing[0];
  if (!reqRow) return NextResponse.json({ error: "Request not found" }, { status: 404 });

  // If accepted, apply payload changes automatically
  if (status === "accepted" && reqRow.payload) {
    const p = reqRow.payload;
    if (reqRow.request_type === "property_update" && reqRow.hotel_id) {
      await queryDb(
        `UPDATE hotels SET
          description = COALESCE($1, description),
          address = COALESCE($2, address),
          contact_email = COALESCE($3, contact_email),
          contact_mobile = COALESCE($4, contact_mobile),
          checkin_time = COALESCE($5, checkin_time),
          checkout_time = COALESCE($6, checkout_time),
          policies = COALESCE($7, policies),
          cancellation_policy = COALESCE($8, cancellation_policy),
          updated_at = NOW()
         WHERE id = $9`,
        [
          p.description ?? null,
          p.address ?? null,
          p.contact_email ?? null,
          p.contact_mobile ?? null,
          p.checkin_time ?? null,
          p.checkout_time ?? null,
          p.policies ?? null,
          p.cancellation_policy ?? null,
          reqRow.hotel_id,
        ]
      );
    } else if (reqRow.request_type === "room_create" && reqRow.hotel_id) {
      await queryDb(
        `INSERT INTO rooms (hotel_id, room_type, hourly_rate, daily_rate, rate_3h, rate_6h, rate_9h, rate_12h, max_occupancy, total_rooms_available)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          reqRow.hotel_id,
          String(p.room_type || "Standard Room"),
          Number(p.hourly_rate || 450),
          Number(p.daily_rate || 2999),
          p.rate_3h ? Number(p.rate_3h) : null,
          p.rate_6h ? Number(p.rate_6h) : null,
          p.rate_9h ? Number(p.rate_9h) : null,
          p.rate_12h ? Number(p.rate_12h) : null,
          Number(p.max_occupancy || 2),
          Number(p.total_rooms_available || 5),
        ]
      );
    } else if (reqRow.request_type === "room_update" && p.room_id) {
      await queryDb(
        `UPDATE rooms SET
          hourly_rate = COALESCE($1, hourly_rate),
          daily_rate = COALESCE($2, daily_rate),
          rate_3h = COALESCE($3, rate_3h),
          rate_6h = COALESCE($4, rate_6h),
          rate_12h = COALESCE($5, rate_12h),
          total_rooms_available = COALESCE($6, total_rooms_available)
         WHERE id = $7`,
        [
          p.hourly_rate !== undefined ? Number(p.hourly_rate) : null,
          p.daily_rate !== undefined ? Number(p.daily_rate) : null,
          p.rate_3h !== undefined ? Number(p.rate_3h) : null,
          p.rate_6h !== undefined ? Number(p.rate_6h) : null,
          p.rate_12h !== undefined ? Number(p.rate_12h) : null,
          p.total_rooms_available !== undefined ? Number(p.total_rooms_available) : null,
          Number(p.room_id),
        ]
      );
    }
  }

  const updated = await queryDb(
    `UPDATE vendor_requests SET status = $1, admin_reply = $2, updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [status, adminReply, id]
  );

  if (reqRow.vendor_email) {
    await sendEmail({
      to: reqRow.vendor_email,
      subject: `Partner Request ${status.toUpperCase()}: ${reqRow.title}`,
      html: `<p>Hello ${reqRow.vendor_name || "Partner"},</p><p>Your request <strong>${reqRow.title}</strong> has been <strong>${status.toUpperCase()}</strong> by Admin.</p><p><strong>Admin Message:</strong> ${adminReply || "Processed."}</p>`,
    });
  }

  await logAudit(staff, `vendor_request_${status}`, { request_id: id, title: reqRow.title });
  return NextResponse.json({ request: updated[0] });
}
