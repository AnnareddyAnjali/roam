import { neon } from "@neondatabase/serverless";

const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_Mk5CYKDjX6Sd@ep-crimson-waterfall-benj1rsq-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function migrateV2() {
  const sql = neon(DATABASE_URL);

  const hotelCols = [
    "ac_type VARCHAR(20) DEFAULT 'ac'",
    "food_type VARCHAR(20) DEFAULT 'both'",
    "payment_type VARCHAR(30) DEFAULT 'full'",
    "partial_payment_percentage DECIMAL(5,2) DEFAULT 25.00",
    "nearby_location VARCHAR(120) DEFAULT 'City Center'",
  ];
  for (const c of hotelCols) {
    await sql(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS ${c};`);
  }

  const bookingCols = [
    "gst_required BOOLEAN DEFAULT FALSE",
    "company_name VARCHAR(200)",
    "gst_number VARCHAR(40)",
    "payment_mode VARCHAR(30) DEFAULT 'full'",
    "terms_accepted BOOLEAN DEFAULT TRUE",
  ];
  for (const c of bookingCols) {
    await sql(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS ${c};`);
  }

  const smtpDefaults = [
    ["smtp_host", ""],
    ["smtp_port", "587"],
    ["smtp_user", ""],
    ["smtp_pass", ""],
  ];
  for (const [k, v] of smtpDefaults) {
    await sql(
      `INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [k, v]
    );
  }

  console.log("Migration v2 completed successfully!");
}

migrateV2()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
