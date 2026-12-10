import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_Mk5CYKDjX6Sd@ep-crimson-waterfall-benj1rsq-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

export async function runMigration() {
  const sql = neon(DATABASE_URL);

  console.log("Running comprehensive migration on Neon PostgreSQL...");

  // 1. Room Types table
  await sql(`
    CREATE TABLE IF NOT EXISTS room_types (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL UNIQUE,
      description TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 2. Roles & Permissions table
  await sql(`
    CREATE TABLE IF NOT EXISTS roles (
      id SERIAL PRIMARY KEY,
      name VARCHAR(80) NOT NULL UNIQUE,
      slug VARCHAR(80) NOT NULL UNIQUE,
      description TEXT,
      permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 3. Taxonomy (Tags & Labels) table
  await sql(`
    CREATE TABLE IF NOT EXISTS taxonomy (
      id SERIAL PRIMARY KEY,
      type VARCHAR(40) NOT NULL, -- 'tag' or 'label'
      name VARCHAR(120) NOT NULL,
      slug VARCHAR(120) NOT NULL,
      icon VARCHAR(100),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 4. Mail Templates table
  await sql(`
    CREATE TABLE IF NOT EXISTS mail_templates (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(100) NOT NULL UNIQUE,
      title VARCHAR(200) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      body_html TEXT NOT NULL,
      variables JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 5. Inventory Calendar table
  await sql(`
    CREATE TABLE IF NOT EXISTS inventory (
      id SERIAL PRIMARY KEY,
      hotel_id INT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
      room_id INT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      date DATE NOT NULL,
      total_rooms INT NOT NULL DEFAULT 5,
      booked_rooms INT NOT NULL DEFAULT 0,
      is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
      price_override DECIMAL(10, 2),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(room_id, date)
    );
  `);

  // 6. Audit Logs table
  await sql(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE SET NULL,
      user_name VARCHAR(120),
      action VARCHAR(120) NOT NULL,
      details JSONB NOT NULL DEFAULT '{}'::jsonb,
      ip_address VARCHAR(50),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 7. Add columns to hotels table if missing
  const hotelColumns = [
    "tags JSONB DEFAULT '[]'::jsonb",
    "labels JSONB DEFAULT '[]'::jsonb",
    "couple_friendly BOOLEAN DEFAULT TRUE",
    "local_id_accepted BOOLEAN DEFAULT TRUE",
    "offers_hourly BOOLEAN DEFAULT TRUE",
    "offers_overnight BOOLEAN DEFAULT TRUE",
    "is_featured BOOLEAN DEFAULT FALSE",
    "checkin_time VARCHAR(30) DEFAULT '12:00 PM'",
    "checkout_time VARCHAR(30) DEFAULT '11:00 AM'",
    "overnight_checkin_time VARCHAR(30) DEFAULT '02:00 PM'",
    "overnight_checkout_time VARCHAR(30) DEFAULT '11:00 AM'",
    "cancellation_policy TEXT",
    "policies TEXT",
    "faqs JSONB DEFAULT '[]'::jsonb",
    "contact_email VARCHAR(160)",
    "contact_mobile VARCHAR(40)",
    "google_map_link TEXT",
    "commission_percentage DECIMAL(5, 2) DEFAULT 15.00",
    "commission_hourly_percentage DECIMAL(5, 2) DEFAULT 15.00",
    "commission_overnight_percentage DECIMAL(5, 2) DEFAULT 15.00",
    "google_rating DECIMAL(3, 2)",
    "vendor_id INT REFERENCES users(id) ON DELETE SET NULL",
  ];

  for (const col of hotelColumns) {
    try {
      await sql(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS ${col};`);
    } catch (err: any) {
      console.log(`Notice: ${err.message}`);
    }
  }

  // 8. Add columns to rooms table if missing
  const roomColumns = [
    "rate_9h DECIMAL(10, 2)",
    "rate_24h DECIMAL(10, 2)",
    "child_rate DECIMAL(10, 2) DEFAULT 0.00",
    "extra_guest_rate DECIMAL(10, 2) DEFAULT 0.00",
  ];

  for (const col of roomColumns) {
    try {
      await sql(`ALTER TABLE rooms ADD COLUMN IF NOT EXISTS ${col};`);
    } catch (err: any) {
      console.log(`Notice: ${err.message}`);
    }
  }

  // 9. Add columns to bookings table if missing
  const bookingColumns = [
    "vendor_payout_amount DECIMAL(10, 2) DEFAULT 0",
    "commission_amount DECIMAL(10, 2) DEFAULT 0",
    "notes TEXT",
    "invoice_number VARCHAR(100)",
  ];

  for (const col of bookingColumns) {
    try {
      await sql(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS ${col};`);
    } catch (err: any) {
      console.log(`Notice: ${err.message}`);
    }
  }

  // 10. Update admin password to exact user request: admin@roamrest.com / admin
  const adminHash = await bcrypt.hash("admin", 10);
  await sql(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ('Admin User', 'admin@roamrest.com', $1, '+91 9876543210', 'admin')
     ON CONFLICT (email) DO UPDATE SET password_hash = $1, role = 'admin'`,
    [adminHash]
  );

  // 11. Ensure Vendor exists
  const vendorHash = await bcrypt.hash("vendor123", 10);
  await sql(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ('Partner Hotel Manager', 'vendor@roamrest.com', $1, '+91 9876543212', 'hotel_admin')
     ON CONFLICT (email) DO UPDATE SET role = 'hotel_admin'`,
    [vendorHash]
  );

  // 12. Ensure SEO Editor exists
  const seoHash = await bcrypt.hash("seo123", 10);
  await sql(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ('SEO Specialist', 'seo@roamrest.com', $1, '+91 9876543211', 'seo_editor')
     ON CONFLICT (email) DO UPDATE SET role = 'seo_editor'`,
    [seoHash]
  );

  // 13. Seed Room Types
  const defaultRoomTypes = [
    "Standard Room",
    "Deluxe Room",
    "Super Deluxe Room",
    "Executive Suite",
    "Poolside Villa",
    "Family Suite",
    "Day-use Transit Room",
  ];
  for (const rt of defaultRoomTypes) {
    await sql(
      `INSERT INTO room_types (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
      [rt]
    );
  }

  // 14. Seed Roles & Permissions
  const defaultRoles = [
    {
      name: "Super Administrator",
      slug: "admin",
      description: "Full platform administration, financial and operational control",
      permissions: [
        "manage_hotels",
        "manage_rooms",
        "manage_inventory",
        "manage_bookings",
        "manage_refunds",
        "manage_vendors",
        "manage_users",
        "manage_roles",
        "manage_coupons",
        "manage_experiences",
        "manage_content",
        "manage_seo",
        "manage_support",
        "manage_reports",
        "manage_settings",
      ],
    },
    {
      name: "Hotel Vendor / Partner Admin",
      slug: "hotel_admin",
      description: "Manage assigned hotel properties, room rates, availability & check-ins",
      permissions: [
        "view_assigned_hotels",
        "manage_assigned_rooms",
        "manage_assigned_inventory",
        "view_assigned_bookings",
        "checkin_checkout",
        "request_refund",
        "view_statements",
        "reply_reviews",
      ],
    },
    {
      name: "Front Desk / Receptionist",
      slug: "desk",
      description: "Handle front-desk check-in, check-out, walk-in bookings and tickets",
      permissions: [
        "view_assigned_bookings",
        "create_walkin_booking",
        "checkin_checkout",
        "view_assigned_rooms",
      ],
    },
    {
      name: "SEO & Content Specialist",
      slug: "seo_editor",
      description: "Manage meta titles, H1-H3 headings, blogs, redirects, sitemaps and schema",
      permissions: ["manage_seo", "manage_blogs", "manage_content"],
    },
  ];

  for (const r of defaultRoles) {
    await sql(
      `INSERT INTO roles (name, slug, description, permissions)
       VALUES ($1, $2, $3, $4::jsonb)
       ON CONFLICT (slug) DO UPDATE SET permissions = EXCLUDED.permissions`,
      [r.name, r.slug, r.description, JSON.stringify(r.permissions)]
    );
  }

  // 15. Seed Taxonomy (Amenity Tags & Property Labels)
  const defaultTags = [
    { type: "tag", name: "Free High-Speed Wi-Fi", slug: "free-wifi", icon: "wifi" },
    { type: "tag", name: "Air Conditioning", slug: "ac", icon: "wind" },
    { type: "tag", name: "24/7 Check-in", slug: "24-7-checkin", icon: "clock" },
    { type: "tag", name: "Free Car Parking", slug: "parking", icon: "car" },
    { type: "tag", name: "Swimming Pool", slug: "swimming-pool", icon: "waves" },
    { type: "tag", name: "Couple Friendly (Local IDs)", slug: "couple-friendly", icon: "heart" },
    { type: "tag", name: "Restaurant & Room Service", slug: "restaurant", icon: "utensils" },
    { type: "tag", name: "Airport Shuttle Service", slug: "airport-shuttle", icon: "plane" },
    { type: "tag", name: "Dedicated Work Desk", slug: "work-desk", icon: "briefcase" },
    { type: "label", name: "Top Rated Stay", slug: "top-rated", icon: "star" },
    { type: "label", name: "Couple Friendly", slug: "couple-friendly-label", icon: "heart" },
    { type: "label", name: "Best Transit Hotel", slug: "transit-stay", icon: "train" },
    { type: "label", name: "Near Airport", slug: "near-airport", icon: "plane" },
    { type: "label", name: "Beachfront Retreat", slug: "beachfront", icon: "sun" },
  ];

  for (const t of defaultTags) {
    await sql(
      `INSERT INTO taxonomy (type, name, slug, icon)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [t.type, t.name, t.slug, t.icon]
    );
  }

  // 16. Seed Mail Templates
  const defaultMailTemplates = [
    {
      slug: "booking_confirmed",
      title: "Booking Confirmation Voucher",
      subject: "Booking Confirmed! Reference: {{booking_code}} — Roam & Rest",
      body_html: `<h2>Booking Confirmed!</h2><p>Dear {{guest_name}},</p><p>Thank you for choosing Roam & Rest. Your stay at <strong>{{hotel_name}}</strong> has been confirmed.</p><p><strong>Check-in:</strong> {{check_in}}<br><strong>Check-out:</strong> {{check_out}}<br><strong>Total Paid:</strong> ₹{{total_price}}</p><p><a href="{{voucher_url}}">View Booking Voucher</a></p>`,
      variables: ["guest_name", "hotel_name", "booking_code", "check_in", "check_out", "total_price", "voucher_url"],
    },
    {
      slug: "booking_cancelled",
      title: "Booking Cancellation & Refund",
      subject: "Booking Cancelled: {{booking_code}} — Roam & Rest",
      body_html: `<h2>Booking Cancelled</h2><p>Dear {{guest_name}},</p><p>Your booking {{booking_code}} at {{hotel_name}} has been cancelled. If eligible, your refund of ₹{{refund_amount}} will be processed within 5-7 business days.</p>`,
      variables: ["guest_name", "hotel_name", "booking_code", "refund_amount"],
    },
    {
      slug: "vendor_partner_welcome",
      title: "Vendor Onboarding Approved",
      subject: "Welcome to Roam & Rest Partner Portal!",
      body_html: `<h2>Welcome Partner!</h2><p>Dear {{partner_name}},</p><p>Your property registration has been approved. You can now login to your dedicated Vendor Desk to manage rooms, tariffs, and check-ins.</p><p><a href="{{vendor_url}}">Login to Vendor Desk</a></p>`,
      variables: ["partner_name", "vendor_url"],
    },
  ];

  for (const mt of defaultMailTemplates) {
    await sql(
      `INSERT INTO mail_templates (slug, title, subject, body_html, variables)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title,
         subject = EXCLUDED.subject,
         body_html = EXCLUDED.body_html,
         variables = EXCLUDED.variables`,
      [mt.slug, mt.title, mt.subject, mt.body_html, JSON.stringify(mt.variables)]
    );
  }

  // 17. Seed initial Audit Log
  await sql(
    `INSERT INTO audit_logs (user_name, action, details)
     VALUES ('System', 'Migration Completed', '{"version": "2.0.0", "modules": ["admin", "vendor", "seo", "blog", "user"]}'::jsonb)`
  );

  console.log("Migration executed successfully!");
}

if (require.main === module) {
  runMigration()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
