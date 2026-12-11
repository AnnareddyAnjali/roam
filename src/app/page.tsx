import Link from "next/link";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { HeroSearchBox } from "@/components/home/HeroSearchBox";
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sun,
  Moon,
  Heart,
  Briefcase,
  Users,
  Umbrella,
  Search,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("home");
  return buildPageMetadata({
    title:
      seo?.meta_title ||
      "Book Hourly Hotels, Overnight Stays & Resorts Across India | Roam & Rest",
    description:
      seo?.meta_description ||
      "Looking for flexible hotel bookings in India? Roam and Rest helps you book hourly hotels, day-use hotels, overnight stays, couple-friendly hotels, and resorts.",
    path: "/",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
    ogImage: seo?.og_image,
  });
}

const SEO_KEYWORDS = [
  { label: "Hotels near me", href: "/hotels" },
  { label: "Hourly hotels near me", href: "/hotels?type=hourly" },
  { label: "Day use hotels near me", href: "/hotels?type=hourly" },
  { label: "Budget hotels in India", href: "/hotels" },
  { label: "Hotels for couples", href: "/hotels" },
  { label: "Hotels near airport", href: "/hotels" },
  { label: "Hotels near railway station", href: "/hotels" },
  { label: "Last minute hotel deals", href: "/hotels" },
  { label: "Weekend resort bookings", href: "/hotels" },
  { label: "Business hotels", href: "/hotels" },
  { label: "Family-friendly hotels", href: "/hotels" },
  { label: "Luxury hotel stays", href: "/hotels" },
];

export default async function HomePage() {
  const [seo, banners, promoBanners, destinations, hotels, experiences, blogs] =
    await Promise.all([
      getSeoPage("home"),
      queryDb<{
        id: number;
        heading1: string;
        heading2_highlight: string | null;
        description: string | null;
        image_path: string;
        image_alt: string | null;
        cta_link: string | null;
      }>("SELECT * FROM banners WHERE is_active = TRUE ORDER BY id DESC LIMIT 6"),
      queryDb<{
        id: number;
        title: string | null;
        image_path: string;
        image_alt: string | null;
        link: string | null;
      }>("SELECT * FROM promo_banners WHERE is_active = TRUE ORDER BY id DESC LIMIT 3"),
      queryDb<{
        id: number;
        name: string;
        slug: string;
        hero_image: string | null;
        hero_image_alt: string | null;
      }>(
        "SELECT id, name, slug, hero_image, hero_image_alt FROM destinations WHERE is_active = TRUE ORDER BY display_order ASC LIMIT 5"
      ),
      queryDb<{
        id: number;
        name: string;
        slug: string;
        city: string;
        city_slug: string;
        rating: number;
        price_range: string | null;
        images: Array<{ url: string; alt?: string }>;
      }>(
        "SELECT id, name, slug, city, city_slug, rating, price_range, images FROM hotels WHERE is_active = TRUE ORDER BY rating DESC LIMIT 8"
      ),
      queryDb<{
        id: number;
        title: string;
        slug: string;
        city: string | null;
        price: number;
        duration: string | null;
        image_path: string | null;
        image_alt: string | null;
      }>("SELECT * FROM experiences WHERE is_active = TRUE ORDER BY id DESC LIMIT 3"),
      queryDb<{
        id: number;
        title: string;
        slug: string;
        excerpt: string | null;
        cover_image: string | null;
        cover_alt: string | null;
        category: string | null;
      }>(
        `SELECT id, title, slug, excerpt, cover_image, cover_alt, category
         FROM blog_posts
         WHERE status = 'published' OR (status = 'scheduled' AND scheduled_at <= NOW())
         ORDER BY COALESCE(published_at, created_at) DESC LIMIT 3`
      ),
    ]);

  const h1 =
    seo?.h1_title || "Book Hourly Hotels, Overnight Stays & Resorts Across India";

  return (
    <main>
      {/* 1. Hero Section */}
      <section className="bg-primary-600 text-white pt-12 pb-20 px-4">
        <div className="max-w-6xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            {h1}
          </h1>
          <p className="text-lg text-primary-100 max-w-3xl">
            {seo?.body_content ||
              "Search flexible day-use rooms, hourly stays, and luxury resort getaways at the best prices."}
          </p>
        </div>
      </section>

      {/* 2. Interactive Search Box */}
      <HeroSearchBox />

      {/* 3. Offers / Banners */}
      <section className="max-w-6xl mx-auto px-4 mb-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-1">Offers</h2>
        <p className="text-slate-500 text-sm mb-5">
          Promotions, deals and special offers for you
        </p>

        {banners.length > 0 ? (
          <div className="flex overflow-x-auto gap-4 pb-2 snap-x">
            {banners.map((b) => (
              <div
                key={b.id}
                className="relative flex-none w-[90%] md:w-[48%] rounded-xl overflow-hidden shadow-sm min-h-[190px] flex items-end p-6 text-white snap-start"
              >
                <OptimizedImage
                  src={b.image_path}
                  alt={b.image_alt || b.heading1}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-slate-900/60" />
                <div className="relative z-10 space-y-2 max-w-md">
                  <h3 className="font-bold text-2xl">{b.heading1}</h3>
                  {b.heading2_highlight && (
                    <span className="inline-block bg-accent-500 text-white text-xs font-bold px-2.5 py-0.5 rounded">
                      {b.heading2_highlight}
                    </span>
                  )}
                  <p className="text-sm text-slate-200">{b.description}</p>
                  <Link
                    href={b.cta_link || "/hotels"}
                    className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-bold text-xs transition-colors"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No special offers available at the moment.</p>
        )}
      </section>

      {/* 4. Trending Destinations (2 Large + 3 Grid) */}
      <section className="max-w-6xl mx-auto px-4 mb-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-1">Trending destinations</h2>
        <p className="text-slate-500 text-sm mb-6">
          Most popular choices for travellers from India
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {destinations.slice(0, 2).map((city) => (
            <Link
              key={city.id}
              href={`/hotels/${city.slug}`}
              className="relative h-64 rounded-xl overflow-hidden group"
            >
              <OptimizedImage
                src={
                  city.hero_image ||
                  "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&q=80"
                }
                alt={city.hero_image_alt || `Hotels in ${city.name}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-slate-900/25 group-hover:bg-slate-900/15 transition-colors" />
              <h3 className="absolute top-4 left-4 text-white text-2xl font-bold drop-shadow">
                {city.name}
              </h3>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {destinations.slice(2, 5).map((city) => (
            <Link
              key={city.id}
              href={`/hotels/${city.slug}`}
              className="relative h-52 rounded-xl overflow-hidden group"
            >
              <OptimizedImage
                src={
                  city.hero_image ||
                  "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&q=80"
                }
                alt={city.hero_image_alt || `Hotels in ${city.name}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-slate-900/25 group-hover:bg-slate-900/15 transition-colors" />
              <h3 className="absolute top-4 left-4 text-white text-2xl font-bold drop-shadow">
                {city.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Promotional Ads */}
      {promoBanners.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 mb-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {promoBanners.map((ad) => (
            <Link
              key={ad.id}
              href={ad.link || "/hotels"}
              className="relative h-44 rounded-xl overflow-hidden border border-slate-200 shadow-sm group"
            >
              <OptimizedImage
                src={ad.image_path}
                alt={ad.image_alt || ad.title || "Promotion"}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </Link>
          ))}
        </section>
      )}

      {/* 6. Stay at our top unique properties */}
      <section className="max-w-6xl mx-auto px-4 mb-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">
            Stay at our top unique properties
          </h2>
          <Link
            href="/hotels"
            className="text-sm font-semibold text-accent-600 hover:underline flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {hotels.map((h) => {
            const firstImg = Array.isArray(h.images) ? h.images[0] : undefined;
            const rating = Number(h.rating || 4.5);
            const ratingLabel =
              rating >= 4.5 ? "Excellent" : rating >= 4.0 ? "Fabulous" : "Good";
            return (
              <Link
                key={h.id}
                href={`/hotel/${h.city_slug}/${h.slug}`}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="relative h-52 w-full">
                  <OptimizedImage
                    src={
                      firstImg?.url ||
                      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80"
                    }
                    alt={firstImg?.alt || `${h.name} in ${h.city}`}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 truncate">{h.name}</h3>
                    <p className="text-xs text-slate-500">{h.city}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="bg-primary-600 text-white font-bold px-1.5 py-0.5 rounded text-xs">
                        {rating.toFixed(1)}
                      </span>
                      <span className="text-xs font-medium text-slate-700">
                        {ratingLabel}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-800 pt-1">
                    Starting from{" "}
                    <span className="font-bold text-accent-600">
                      {h.price_range || "₹1,199"}
                    </span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. Curated Experiences */}
      {experiences.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 mb-14 bg-gradient-to-br from-amber-50/60 via-white to-rose-50/50 rounded-3xl p-6 sm:p-8 border border-amber-100/80">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
                Handpicked Daycations &amp; Retreats
              </span>
              <h2 className="text-2xl font-bold text-slate-800 mt-0.5">
                Curated Experiences &amp; Daycations
              </h2>
            </div>
            <Link
              href="/experiences"
              className="text-sm font-semibold text-accent-600 hover:underline flex items-center gap-1"
            >
              All experiences <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {experiences.map((exp) => (
              <Link
                key={exp.id}
                href={`/experience/${exp.slug}`}
                className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative h-48 w-full overflow-hidden">
                  <OptimizedImage
                    src={
                      exp.image_path ||
                      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80"
                    }
                    alt={exp.image_alt || exp.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-white/95 text-primary-600 text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                    {exp.city} · {exp.duration}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <h3 className="font-bold text-primary-600 group-hover:text-accent-600 transition-colors">
                    {exp.title}
                  </h3>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                    <p className="text-base font-extrabold text-slate-900">
                      ₹{Number(exp.price).toLocaleString("en-IN")}
                    </p>
                    <span className="text-xs font-semibold text-accent-600">
                      Book Experience →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 8. Roam & Rest Platform Guide (SEO Rich Content Section) */}
      <section className="max-w-6xl mx-auto px-4 pt-12 border-t border-slate-200 space-y-12">
        <div className="bg-gradient-to-br from-slate-50 via-white to-primary-50/40 rounded-2xl p-6 sm:p-10 border border-slate-200 shadow-sm">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary-100 text-primary-600 mb-4">
            <ShieldCheck className="w-4 h-4" /> India&apos;s Flexible Stay Platform · Roam &amp; Rest
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            Book Hourly Hotels, Overnight Stays &amp; Resorts Across India | Roam &amp; Rest
          </h2>
          <p className="text-slate-600 leading-relaxed max-w-4xl">
            Roam and Rest helps you book hourly hotels, day-use hotels, overnight stays, couple-friendly hotels, business hotels, budget hotels, luxury hotels, and resorts at affordable prices with instant confirmation.
          </p>
        </div>

        {/* 2-Column: Trusted Platform & Why Choose Hourly Hotels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">
              India&apos;s Trusted Platform for Hourly Hotel Booking
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Traditional hotel bookings often require paying for an entire day, even when you only need a room for a few hours. Our platform allows you to book hourly hotels and day-use rooms that match your schedule and budget.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700">
                3, 6, 9 &amp; 12 Hour Packs
              </span>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700">
                Pay Only for Time Used
              </span>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700">
                Instant Confirmation
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-4">
            <h3 className="text-xl font-bold">Why Choose Hourly Hotels?</h3>
            <ul className="space-y-2.5 text-sm text-primary-100">
              {[
                "Pay only for the hours you need",
                "Flexible check-in and check-out options",
                "Instant booking confirmation",
                "Clean and verified hotel rooms",
                "Convenient locations near airports & railway stations",
                "Ideal for business, leisure, and transit travelers",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Book Hotels for Every Travel Need (7 Cards) */}
        <div className="space-y-6">
          <div>
            <span className="text-primary-600 font-bold text-xs uppercase tracking-wider">
              Tailored Accommodations
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mt-1">
              Book Hotels for Every Travel Need
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Clock, title: "Hourly Hotels", desc: "Book hotel rooms by the hour for short stays, transit breaks, business meetings, or workcations." },
              { icon: Sun, title: "Day Use Hotels", desc: "Reserve hotel rooms during the daytime without paying for a full overnight stay." },
              { icon: Moon, title: "Overnight Hotels", desc: "Choose from budget, standard, premium, and luxury hotels for overnight accommodation." },
              { icon: Heart, title: "Couple-Friendly Hotels", desc: "Safe, comfortable, and verified hotels that welcome adult couples with hassle-free check-in." },
              { icon: Briefcase, title: "Business Hotels", desc: "Stay productive with hotels offering Wi-Fi, workspaces, and convenient business locations." },
              { icon: Users, title: "Family Hotels", desc: "Spacious accommodations with family-friendly amenities for a comfortable travel experience." },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2"
                >
                  <Icon className="w-6 h-6 text-accent-500" />
                  <h3 className="text-lg font-bold text-slate-800">{card.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm md:col-span-2 lg:col-span-3 flex items-center gap-4">
              <Umbrella className="w-7 h-7 text-accent-500 shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-slate-800">Resorts &amp; Weekend Getaways</h3>
                <p className="text-sm text-slate-600">
                  Explore premium resorts, luxury retreats, nature resorts, beach resorts, and hill station stays across India.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Nationwide Coverage + 12 SEO Keyword Badges */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-2xl font-bold text-slate-800">
            Affordable Hotel Booking Across India
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {SEO_KEYWORDS.map((kw) => (
              <Link
                key={kw.label}
                href={kw.href}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-primary-50 text-slate-700 hover:text-primary-600 border border-slate-200 text-xs sm:text-sm font-medium transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-slate-400" />
                {kw.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Latest Travel Blogs */}
      {blogs.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-primary-600">
              Travel Guides &amp; Stay Tips
            </h2>
            <Link
              href="/blog"
              className="text-sm font-semibold text-accent-600 hover:underline flex items-center gap-1"
            >
              Read all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.map((b) => (
              <Link
                key={b.id}
                href={`/blog/${b.slug}`}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-100"
              >
                <div className="relative h-44 w-full">
                  <OptimizedImage
                    src={
                      b.cover_image ||
                      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&q=80"
                    }
                    alt={b.cover_alt || b.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <span className="text-xs font-semibold text-accent-600 uppercase">
                    {b.category || "Travel Guide"}
                  </span>
                  <h3 className="font-bold text-primary-600 line-clamp-2">{b.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{b.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
