-- Roam & Rest — Neon PostgreSQL Schema
-- Complete schema for Users, Vendors/Desk, Admin, Hotels, Destinations, Experiences, Banners, Coupons, Bookings, Blogs & Technical SEO

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (customers, hotel vendors/desk, SEO team editors, admins)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  role VARCHAR(30) NOT NULL DEFAULT 'user'
    CHECK (role IN ('user', 'hotel_admin', 'receptionist', 'desk', 'seo_editor', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Destinations (e.g., Hotels in Chennai, Hotels in Goa)
CREATE TABLE IF NOT EXISTS destinations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  state VARCHAR(120),
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  tagline VARCHAR(255),
  description TEXT,
  h1_title VARCHAR(255),
  h2_subtitle VARCHAR(255),
  h3_highlights TEXT,
  hero_image VARCHAR(500),
  hero_image_alt VARCHAR(255),
  meta_title VARCHAR(200),
  meta_description VARCHAR(320),
  canonical_url VARCHAR(500),
  is_indexed BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_destinations_slug ON destinations(slug);

-- 3. Properties / Hotels
CREATE TABLE IF NOT EXISTS hotels (
  id SERIAL PRIMARY KEY,
  destination_id INT REFERENCES destinations(id) ON DELETE SET NULL,
  owner_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  city VARCHAR(100) NOT NULL,
  city_slug VARCHAR(120) NOT NULL,
  address TEXT NOT NULL,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  description TEXT,
  h1_title VARCHAR(255),
  h2_subtitle VARCHAR(255),
  h3_highlights TEXT,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 4.50,
  review_count INT NOT NULL DEFAULT 0,
  price_range VARCHAR(40) DEFAULT '₹999 - ₹4,999',
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  meta_title VARCHAR(200),
  meta_description VARCHAR(320),
  canonical_url VARCHAR(500),
  is_indexed BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hotels_city_slug ON hotels(city_slug, slug);
CREATE INDEX IF NOT EXISTS idx_hotels_active ON hotels(is_active, is_indexed);

-- 4. Rooms (Hourly & Daily Rates)
CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  hotel_id INT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  room_type VARCHAR(120) NOT NULL,
  hourly_rate DECIMAL(10, 2) NOT NULL,
  daily_rate DECIMAL(10, 2) NOT NULL,
  rate_3h DECIMAL(10, 2),
  rate_6h DECIMAL(10, 2),
  rate_9h DECIMAL(10, 2),
  rate_12h DECIMAL(10, 2),
  rate_24h DECIMAL(10, 2),
  max_occupancy INT NOT NULL DEFAULT 2,
  total_rooms_available INT NOT NULL DEFAULT 5,
  images JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 5. Reviews & Ratings
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  hotel_id INT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  author_name VARCHAR(120) NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(200),
  comment TEXT NOT NULL,
  admin_reply TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  booking_code VARCHAR(40) NOT NULL UNIQUE,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  hotel_id INT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  room_id INT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  guest_name VARCHAR(120) NOT NULL,
  guest_email VARCHAR(160) NOT NULL,
  guest_phone VARCHAR(30) NOT NULL,
  check_in_datetime TIMESTAMPTZ NOT NULL,
  check_out_datetime TIMESTAMPTZ NOT NULL,
  booking_type VARCHAR(20) NOT NULL CHECK (booking_type IN ('hourly', 'daily')),
  coupon_code VARCHAR(50),
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_price DECIMAL(10, 2) NOT NULL,
  payment_status VARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  booking_status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (booking_status IN ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  refund_amount DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Enquiries (Contact Us)
CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(30),
  hotel_id INT REFERENCES hotels(id) ON DELETE SET NULL,
  subject VARCHAR(200),
  message TEXT NOT NULL,
  admin_reply TEXT,
  source_page VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Offers / Hero Banners
CREATE TABLE IF NOT EXISTS banners (
  id SERIAL PRIMARY KEY,
  heading1 VARCHAR(200) NOT NULL,
  heading2_highlight VARCHAR(200),
  description TEXT,
  image_path VARCHAR(500) NOT NULL,
  image_alt VARCHAR(255),
  cta_link VARCHAR(255) DEFAULT '/hotels',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Promotional Ad Banners
CREATE TABLE IF NOT EXISTS promo_banners (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200),
  image_path VARCHAR(500) NOT NULL,
  image_alt VARCHAR(255),
  link VARCHAR(500),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Experiences (Curated Stays & Activities)
CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  slug VARCHAR(240) NOT NULL UNIQUE,
  city VARCHAR(120),
  price DECIMAL(10, 2) NOT NULL DEFAULT 999,
  duration VARCHAR(80),
  short_description TEXT,
  description TEXT,
  image_path VARCHAR(500),
  image_alt VARCHAR(255),
  meta_title VARCHAR(200),
  meta_description VARCHAR(320),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Coupons
CREATE TABLE IF NOT EXISTS coupons (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  discount_type VARCHAR(20) NOT NULL DEFAULT 'percent' CHECK (discount_type IN ('percent', 'fixed')),
  discount_value DECIMAL(10, 2) NOT NULL,
  min_booking_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  max_discount DECIMAL(10, 2),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Partner Property Registrations (List Your Property)
CREATE TABLE IF NOT EXISTS partner_registrations (
  id SERIAL PRIMARY KEY,
  property_name VARCHAR(220) NOT NULL,
  owner_name VARCHAR(150) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  city VARCHAR(120) NOT NULL,
  property_type VARCHAR(80) NOT NULL DEFAULT 'Hotel',
  total_rooms INT DEFAULT 10,
  address TEXT,
  notes TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Support Tickets (Users & Vendor Desk)
CREATE TABLE IF NOT EXISTS support_tickets (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  booking_code VARCHAR(40),
  subject VARCHAR(220) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Blog Posts
CREATE TABLE IF NOT EXISTS blog_posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  slug VARCHAR(240) NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  h1_title VARCHAR(255),
  h2_headings JSONB NOT NULL DEFAULT '[]'::jsonb,
  h3_headings JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image VARCHAR(500),
  cover_alt VARCHAR(255),
  category VARCHAR(100),
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  internal_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_blog_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
  publish_frequency VARCHAR(20) NOT NULL DEFAULT 'once' CHECK (publish_frequency IN ('once', 'daily', 'weekly')),
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  meta_title VARCHAR(200),
  meta_description VARCHAR(320),
  canonical_url VARCHAR(500),
  is_indexed BOOLEAN NOT NULL DEFAULT TRUE,
  author_name VARCHAR(120) NOT NULL DEFAULT 'Roam & Rest Editorial',
  views INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_status_published ON blog_posts(status, published_at);
CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug);

-- 15. Editable SEO Pages
CREATE TABLE IF NOT EXISTS seo_pages (
  id SERIAL PRIMARY KEY,
  page_key VARCHAR(100) NOT NULL UNIQUE,
  route_path VARCHAR(255) NOT NULL UNIQUE,
  page_name VARCHAR(120) NOT NULL,
  h1_title VARCHAR(255),
  h2_headings JSONB NOT NULL DEFAULT '[]'::jsonb,
  h3_headings JSONB NOT NULL DEFAULT '[]'::jsonb,
  body_content TEXT,
  meta_title VARCHAR(200),
  meta_description VARCHAR(320),
  canonical_url VARCHAR(500),
  og_image VARCHAR(500),
  og_image_alt VARCHAR(255),
  is_indexed BOOLEAN NOT NULL DEFAULT TRUE,
  include_in_sitemap BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. 301 / 302 Redirects
CREATE TABLE IF NOT EXISTS redirects (
  id SERIAL PRIMARY KEY,
  source_path VARCHAR(500) NOT NULL UNIQUE,
  destination_path VARCHAR(500) NOT NULL,
  status_code INT NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302)),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  hits INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. Site & Google Integration Settings
CREATE TABLE IF NOT EXISTS site_settings (
  key VARCHAR(100) PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
