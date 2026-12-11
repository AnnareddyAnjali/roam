import { NextResponse } from "next/server";
import { z } from "zod";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/mailer";

const enquirySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  hotel_id: z.number().optional().nullable(),
  subject: z.string().optional(),
  message: z.string().min(5),
  source_page: z.string().optional(),
});

export async function GET() {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await queryDb("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200");
  return NextResponse.json({ enquiries: rows });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
    }

    const rows = await queryDb(
      `INSERT INTO enquiries (name, email, phone, hotel_id, subject, message, source_page)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, created_at`,
      [
        parsed.data.name,
        parsed.data.email,
        parsed.data.phone || null,
        parsed.data.hotel_id || null,
        parsed.data.subject || "General Enquiry",
        parsed.data.message,
        parsed.data.source_page || "/",
      ]
    );

    await sendEmail({
      to: parsed.data.email,
      subject: `We received your enquiry: ${parsed.data.subject || "Roam & Rest Support"}`,
      html: `<p>Dear ${parsed.data.name},</p><p>Thank you for contacting Roam &amp; Rest. We received your message and our team will reply shortly.</p><blockquote>${parsed.data.message}</blockquote>`,
    });

    return NextResponse.json({ enquiry: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Enquiry error:", err);
    return NextResponse.json({ error: "Could not submit enquiry" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const rows = await queryDb<{ id: number; name: string; email: string; subject: string }>(
    `UPDATE enquiries SET
      admin_reply = COALESCE($1, admin_reply),
      status = COALESCE($2, status)
     WHERE id = $3 RETURNING *`,
    [body.admin_reply ?? null, body.status ?? null, Number(body.id)]
  );

  if (rows[0]?.email && body.admin_reply) {
    await sendEmail({
      to: rows[0].email,
      subject: `Reply to your enquiry: ${rows[0].subject || "Roam & Rest"}`,
      html: `<p>Dear ${rows[0].name},</p><p>${body.admin_reply}</p><p>— Roam &amp; Rest Support Team</p>`,
    });
  }

  await logAudit(admin, "contact_message_replied", { id: body.id, status: body.status });
  return NextResponse.json({ enquiry: rows[0] });
}

export async function DELETE(request: Request) {
  const admin = await requireSeoOrAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await queryDb("DELETE FROM enquiries WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
