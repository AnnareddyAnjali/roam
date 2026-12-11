import { neon } from "@neondatabase/serverless";

const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_Mk5CYKDjX6Sd@ep-crimson-waterfall-benj1rsq-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function migrateV3() {
  const sql = neon(DATABASE_URL);

  // 1. Vendor Requests & Admin Accept/Reject Inbox
  await sql(`
    CREATE TABLE IF NOT EXISTS vendor_requests (
      id SERIAL PRIMARY KEY,
      vendor_id INT REFERENCES users(id) ON DELETE CASCADE,
      vendor_name VARCHAR(150),
      vendor_email VARCHAR(160),
      hotel_id INT REFERENCES hotels(id) ON DELETE SET NULL,
      hotel_name VARCHAR(255),
      request_type VARCHAR(60) NOT NULL, -- 'property_update' | 'room_update' | 'room_create' | 'general_message'
      title VARCHAR(255) NOT NULL,
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      vendor_message TEXT,
      status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
      admin_reply TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 2. Enhance support_tickets with ticket_code, category, priority
  const ticketCols = [
    "ticket_code VARCHAR(40)",
    "category VARCHAR(60) DEFAULT 'Booking'",
    "priority VARCHAR(30) DEFAULT 'Normal'",
  ];
  for (const c of ticketCols) {
    await sql(`ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS ${c};`);
  }

  // 3. Seed the 8 rich Mail Templates into mail_templates
  const templates = [
    {
      slug: "customer_cancellation",
      title: "Customer Cancellation Confirmation",
      subject: "Booking Cancelled ({{booking_code}}) — Roam & Rest",
      body: "BOOKING CANCELLED — Hello {{guest_name}}, your booking {{booking_code}} at {{hotel_name}} has been cancelled. Refund ₹{{refund_amount}} initiated.",
      vars: ["guest_name", "booking_code", "hotel_name", "refund_amount"],
    },
    {
      slug: "hotel_cancellation",
      title: "Hotel / Vendor Cancellation Notice",
      subject: "Important: Booking Cancelled by Hotel ({{booking_code}}) — Roam & Rest",
      body: "We regret to inform you that {{hotel_name}} cancelled booking {{booking_code}}. Full refund of ₹{{refund_amount}} has been initiated.",
      vars: ["guest_name", "booking_code", "hotel_name", "refund_amount"],
    },
    {
      slug: "ticket_created",
      title: "Support Ticket Created",
      subject: "Support Ticket Created: {{ticket_code}} — Roam & Rest",
      body: "Hello {{customer_name}}, your support ticket {{ticket_code}} ({{category}}, Priority: {{priority}}) has been received.",
      vars: ["customer_name", "ticket_code", "category", "priority"],
    },
    {
      slug: "query_response",
      title: "Customer Query Response",
      subject: "Response to Your Query ({{ticket_code}}) — Roam & Rest",
      body: "Hello {{customer_name}}, here is our response to your query {{ticket_code}}: {{reply}}",
      vars: ["customer_name", "ticket_code", "reply"],
    },
    {
      slug: "customer_issue",
      title: "Customer Issue / Complaint",
      subject: "Issue Reported ({{ticket_code}}) — Roam & Rest",
      body: "Hello {{customer_name}}, we registered your complaint {{ticket_code}} for {{hotel_name}}. Current status: {{status}}.",
      vars: ["customer_name", "ticket_code", "hotel_name", "status"],
    },
    {
      slug: "vendor_support_ticket",
      title: "Hotel / Vendor Partner Support Ticket",
      subject: "Partner Support Ticket ({{ticket_code}}) — Action Required",
      body: "Hello {{partner_name}}, a support request {{ticket_code}} has been raised for {{hotel_name}}. Action required: {{action_required}}",
      vars: ["partner_name", "ticket_code", "hotel_name", "action_required"],
    },
    {
      slug: "ticket_status_update",
      title: "Support Ticket Status Update",
      subject: "Ticket Update ({{ticket_code}}) — {{status}}",
      body: "Hello {{customer_name}}, your ticket {{ticket_code}} status is now {{status}}. Update: {{reply}}",
      vars: ["customer_name", "ticket_code", "status", "reply"],
    },
    {
      slug: "issue_resolved",
      title: "Support Ticket Resolved",
      subject: "Ticket Resolved ({{ticket_code}}) — Roam & Rest",
      body: "Hello {{customer_name}}, your support ticket {{ticket_code}} has been resolved. Resolution: {{reply}}",
      vars: ["customer_name", "ticket_code", "reply"],
    },
  ];

  for (const t of templates) {
    await sql(
      `INSERT INTO mail_templates (slug, title, subject, body_html, variables)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, subject = EXCLUDED.subject`,
      [t.slug, t.title, t.subject, t.body, JSON.stringify(t.vars)]
    );
  }

  console.log("Migration v3 completed successfully!");
}

migrateV3()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
