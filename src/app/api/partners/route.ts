import { NextResponse } from "next/server";
import { z } from "zod";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";

const partnerSchema = z.object({
  property_name: z.string().min(2),
  owner_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  city: z.string().min(2),
  property_type: z.string().optional(),
  total_rooms: z.number().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET() {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await queryDb("SELECT * FROM partner_registrations ORDER BY created_at DESC");
  return NextResponse.json({ registrations: rows });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = partnerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
  }

  const rows = await queryDb(
    `INSERT INTO partner_registrations (
      property_name, owner_name, email, phone, city, property_type, total_rooms, address, notes
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [
      parsed.data.property_name,
      parsed.data.owner_name,
      parsed.data.email,
      parsed.data.phone,
      parsed.data.city,
      parsed.data.property_type || "Hotel",
      parsed.data.total_rooms || 10,
      parsed.data.address || "",
      parsed.data.notes || "",
    ]
  );

  await sendEmail({
    to: parsed.data.email,
    subject: `Property Registration Received: ${parsed.data.property_name}`,
    html: `<p>Dear ${parsed.data.owner_name},</p><p>Thank you for registering <strong>${parsed.data.property_name}</strong> (${parsed.data.city}) with Roam &amp; Rest. Our onboarding specialist will review your details and reach out within 24 hours.</p>`,
  });

  return NextResponse.json({ registration: rows[0] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await requireSeoOrAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const rows = await queryDb(
    "UPDATE partner_registrations SET status = $1 WHERE id = $2 RETURNING *",
    [body.status, Number(body.id)]
  );
  return NextResponse.json({ registration: rows[0] });
}
