import { readFileSync } from "fs";
import { join } from "path";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("Missing DATABASE_URL environment variable.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const schemaPath = join(process.cwd(), "src", "db", "schema.sql");
  const schemaSql = readFileSync(schemaPath, "utf-8");

  console.log("Applying Neon PostgreSQL schema...");
  const statements = schemaSql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    await sql(stmt);
  }

  // 1. Default Admin (admin@roamrest.com / admin), Vendor, SEO Editor, and Customer
  const adminHash = await bcrypt.hash("admin", 10);
  const vendorHash = await bcrypt.hash("vendor123", 10);
  const seoHash = await bcrypt.hash("seo123", 10);
  const userHash = await bcrypt.hash("user123", 10);

  await sql(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ($1, $2, $3, $4, 'admin')
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin'`,
    ["Admin User", "admin@roamrest.com", adminHash, "+91 9876543210"]
  );

  await sql(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ($1, $2, $3, $4, 'hotel_admin')
     ON CONFLICT (email) DO NOTHING`,
    ["Partner Hotel Manager", "vendor@roamrest.com", vendorHash, "+91 9876543212"]
  );

  await sql(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ($1, $2, $3, $4, 'seo_editor')
     ON CONFLICT (email) DO NOTHING`,
    ["SEO Content Lead", "seo@roamrest.com", seoHash, "+91 9876543211"]
  );

  await sql(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ($1, $2, $3, $4, 'user')
     ON CONFLICT (email) DO NOTHING`,
    ["Guest Traveller", "user@roamrest.com", userHash, "+91 9876543213"]
  );

  // 2. Site Settings
  const defaultSettings: Array<[string, string]> = [
    ["organization_name", "Roam & Rest"],
    ["organization_phone", "+91 98765 43210"],
    ["organization_email", "hello@roamandrest.in"],
    ["gsc_verification", ""],
    ["ga4_id", ""],
    ["gtm_id", ""],
    ["sitemap_enabled", "true"],
    ["robots_txt_extra", "Disallow: /admin\nDisallow: /vendor\nDisallow: /api/"],
  ];
  for (const [key, value] of defaultSettings) {
    await sql(
      `INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [key, value]
    );
  }

  // 3. SEO Pages
  const seoPages = [
    {
      key: "home",
      route: "/",
      name: "Home Page",
      h1: "Book Hourly Hotels, Overnight Stays & Resorts Across India",
      h2: ["Offers", "Trending destinations", "Stay at our top unique properties", "Travel Guides & Stay Tips"],
      h3: ["Pay Only for Hours You Stay", "Couple-Friendly & Verified Properties"],
      body: "Search flexible day-use rooms, hourly stays, and luxury resort getaways at the best prices.",
      metaTitle: "Book Hourly Hotels, Overnight Stays & Resorts Across India | Roam & Rest",
      metaDesc: "Looking for flexible hotel bookings in India? Roam and Rest helps you book hourly hotels, day-use hotels, overnight stays, couple-friendly hotels, and resorts.",
    },
    {
      key: "hotels",
      route: "/hotels",
      name: "All Hotels",
      h1: "Verified Hourly & Overnight Hotels in India",
      h2: ["Browse by Destination", "Top Rated Stays"],
      h3: ["3h, 6h, 9h, 12h & 24h Flexible Slots"],
      body: "Compare hourly and daily hotel rooms across major Indian cities with instant booking.",
      metaTitle: "All Hotels & Flexible Stays in India | Roam & Rest",
      metaDesc: "Explore curated hourly and overnight hotels across India. Filter by city, amenities, and flexible stay durations.",
    },
    {
      key: "blog",
      route: "/blog",
      name: "Travel Blog",
      h1: "Roam & Rest Travel Journal & Stay Guides",
      h2: ["Latest City Guides", "Hourly Stay Tips"],
      h3: ["Curated by Our Editorial Team"],
      body: "Discover city travel guides, workation tips, and smart stay ideas across India.",
      metaTitle: "Travel Guides, Hotel Tips & City Blogs | Roam & Rest",
      metaDesc: "Read expert travel guides, weekend getaway ideas, and smart hourly hotel tips across India.",
    },
    {
      key: "contact",
      route: "/contact-us",
      name: "Contact Us",
      h1: "Contact Roam & Rest Support",
      h2: ["Send Us an Enquiry", "24/7 Booking Assistance"],
      h3: ["Partner & Corporate Stays"],
      body: "Have a question about a booking or want to partner with Roam & Rest? Reach out anytime.",
      metaTitle: "Contact Us — 24/7 Hotel Booking Support | Roam & Rest",
      metaDesc: "Contact Roam & Rest for booking enquiries, customer support, and property partnership inquiries.",
    },
    {
      key: "experiences",
      route: "/experiences",
      name: "Experiences",
      h1: "Curated Stay Experiences & Daycations",
      h2: ["Handpicked Resort & Spa Packages"],
      h3: ["Instant Confirmation"],
      body: "Book pool daycations, boutique dining stays, and weekend retreats across India.",
      metaTitle: "Curated Hotel Experiences & Daycations | Roam & Rest",
      metaDesc: "Discover curated daycations, resort experiences, and weekend escapes on Roam & Rest.",
    },
    {
      key: "faq",
      route: "/faq",
      name: "Help & FAQs",
      h1: "Frequently Asked Questions",
      h2: ["Hourly Bookings, Check-in & Cancellations"],
      h3: ["Customer Support"],
      body: "Find answers to common questions about hourly stays, couple-friendly check-in, payments, and refunds.",
      metaTitle: "Help & FAQs — Hourly & Overnight Hotel Bookings | Roam & Rest",
      metaDesc: "Answers to frequently asked questions about Roam & Rest hourly stays, check-in IDs, and refunds.",
    },
  ];
  for (const p of seoPages) {
    await sql(
      `INSERT INTO seo_pages (page_key, route_path, page_name, h1_title, h2_headings, h3_headings, body_content, meta_title, meta_description)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8, $9)
       ON CONFLICT (page_key) DO NOTHING`,
      [p.key, p.route, p.name, p.h1, JSON.stringify(p.h2), JSON.stringify(p.h3), p.body, p.metaTitle, p.metaDesc]
    );
  }

  // 4. Destinations (5 Trending Cities matching roamandrest.in)
  const cities = [
    {
      name: "Chennai",
      slug: "chennai",
      state: "Tamil Nadu",
      tagline: "Business hubs, Marina breeze & flexible day-use stays",
      desc: "Find verified hourly and overnight hotels in Chennai near T. Nagar, OMR, Guindy, and Chennai International Airport.",
      img: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&q=80",
      order: 1,
    },
    {
      name: "Goa",
      slug: "goa",
      state: "Goa",
      tagline: "Beachfront resorts, boutique villas & quick transit rooms",
      desc: "Discover boutique stays, couple-friendly resorts, and hourly transit rooms in North and South Goa.",
      img: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80",
      order: 2,
    },
    {
      name: "Bengaluru",
      slug: "bengaluru",
      state: "Karnataka",
      tagline: "Tech corridors, Koramangala cafes & workation suites",
      desc: "Book hourly and overnight hotels in Bengaluru near Whitefield, Indiranagar, MG Road, and Kempegowda Airport.",
      img: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=1200&q=80",
      order: 3,
    },
    {
      name: "Mumbai",
      slug: "mumbai",
      state: "Maharashtra",
      tagline: "Airport transit rooms, Bandra boutiques & sea-view stays",
      desc: "Book verified day-use and overnight hotels in Mumbai near Andheri, BKC, Colaba, and Chhatrapati Shivaji Airport.",
      img: "https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=1200&q=80",
      order: 4,
    },
    {
      name: "Hyderabad",
      slug: "hyderabad",
      state: "Telangana",
      tagline: "HITEC City stays, Jubilee Hills & Banjara Hills hotels",
      desc: "Flexible 3h, 6h, 12h and overnight hotel rooms in Hyderabad near HITEC City, Gachibowli, and RGIA Airport.",
      img: "https://images.unsplash.com/photo-1572455044327-7348c1be7067?w=1200&q=80",
      order: 5,
    },
  ];

  for (const c of cities) {
    await sql(
      `INSERT INTO destinations (name, slug, state, tagline, description, h1_title, h2_subtitle, h3_highlights, hero_image, hero_image_alt, meta_title, meta_description, display_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       ON CONFLICT (slug) DO NOTHING`,
      [
        c.name,
        c.slug,
        c.state,
        c.tagline,
        c.desc,
        `Hotels in ${c.name} — Hourly & Overnight Stays`,
        `Flexible 3h, 6h, 12h & Daily Rooms Across ${c.name}`,
        "Near Airport, Business Hubs & Transit Centers",
        c.img,
        `Hotels in ${c.name}`,
        `Hotels in ${c.name} | Hourly & Overnight Stays | Roam & Rest`,
        c.desc,
        c.order,
      ]
    );
  }

  // 5. Offers / Banners
  const existingBanners = await sql("SELECT id FROM banners LIMIT 1");
  if (existingBanners.length === 0) {
    await sql(
      `INSERT INTO banners (heading1, heading2_highlight, description, image_path, image_alt, cta_link)
       VALUES
       ('Save 20% on Hourly Stays', 'Use Code ROAM20', 'Book 3h, 6h, or 12h day-use rooms across Chennai, Goa & Bengaluru.', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80', 'Luxury hotel pool offer', '/hotels?type=hourly'),
       ('Weekend Resort Escapes', 'Up to 30% Off', 'Handpicked beach resorts and boutique villas with instant confirmation.', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80', 'Beach resort weekend offer', '/hotels/goa')`
    );
  }

  // 6. Coupons
  await sql(
    `INSERT INTO coupons (code, discount_type, discount_value, min_booking_amount, is_active)
     VALUES ('ROAM20', 'percent', 20, 999, TRUE)
     ON CONFLICT (code) DO NOTHING`
  );

  // 7. Experiences
  await sql(
    `INSERT INTO experiences (title, slug, city, price, duration, short_description, description, image_path, image_alt, meta_title, meta_description)
     VALUES
     ('Coastal Sunset Cabana & Pool Daycation', 'coastal-sunset-cabana-goa', 'Goa', 2499, '6 Hours', 'Private poolside cabana with welcome drinks and beach access in North Goa.', 'Enjoy a relaxing 6-hour daycation at Casa Solara Beach Boutique with private cabana seating, pool access, and complimentary refreshments.', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80', 'Poolside cabana in Goa', 'Coastal Sunset Cabana Daycation in Goa | Roam & Rest', 'Book a 6-hour poolside cabana daycation in Calangute, Goa on Roam & Rest.')
     ON CONFLICT (slug) DO NOTHING`
  );

  console.log("Seed completed successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
