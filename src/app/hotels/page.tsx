import Link from "next/link";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { MapPin, Star } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("hotels");
  return buildPageMetadata({
    title: seo?.meta_title || "All Hotels & Flexible Stays in India | Roam & Rest",
    description:
      seo?.meta_description ||
      "Browse verified hourly and overnight hotels across India. Filter by city, amenities, and flexible check-in.",
    path: "/hotels",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
  });
}

export default async function HotelsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [seo, destinations, hotels] = await Promise.all([
    getSeoPage("hotels"),
    queryDb<{ id: number; name: string; slug: string }>(
      "SELECT id, name, slug FROM destinations WHERE is_active = TRUE ORDER BY display_order ASC"
    ),
    q
      ? queryDb<{
          id: number;
          name: string;
          slug: string;
          city: string;
          city_slug: string;
          rating: number;
          price_range: string | null;
          images: Array<{ url: string; alt?: string }>;
        }>(
          `SELECT id, name, slug, city, city_slug, rating, price_range, images
           FROM hotels WHERE is_active = TRUE AND (name ILIKE $1 OR city ILIKE $1)
           ORDER BY rating DESC`,
          [`%${q}%`]
        )
      : queryDb<{
          id: number;
          name: string;
          slug: string;
          city: string;
          city_slug: string;
          rating: number;
          price_range: string | null;
          images: Array<{ url: string; alt?: string }>;
        }>(
          "SELECT id, name, slug, city, city_slug, rating, price_range, images FROM hotels WHERE is_active = TRUE ORDER BY rating DESC"
        ),
  ]);

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Hotels", url: "/hotels" },
        ]}
      />

      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">
          {seo?.h1_title || "Verified Hourly & Overnight Hotels in India"}
        </h1>
        <p className="text-slate-600 max-w-3xl">
          {seo?.body_content ||
            "Compare hourly and daily hotel rooms across major Indian cities with instant booking."}
        </p>

        {/* Destination Pills */}
        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            href="/hotels"
            className="px-4 py-1.5 rounded-full text-sm font-medium bg-primary-600 text-white"
          >
            All Cities
          </Link>
          {destinations.map((d) => (
            <Link
              key={d.id}
              href={`/hotels/${d.slug}`}
              className="px-4 py-1.5 rounded-full text-sm font-medium bg-white border border-slate-200 text-primary-600 hover:border-accent-500"
            >
              Hotels in {d.name}
            </Link>
          ))}
        </div>
      </div>

      {hotels.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <p className="text-slate-600">No properties matched your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels.map((h) => {
            const firstImg = Array.isArray(h.images) ? h.images[0] : undefined;
            return (
              <Link
                key={h.id}
                href={`/hotel/${h.city_slug}/${h.slug}`}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-100 flex flex-col"
              >
                <div className="relative h-48 w-full">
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
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-accent-500" />
                        {h.city}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {Number(h.rating).toFixed(1)}
                      </span>
                    </div>
                    <h2 className="font-bold text-lg text-primary-600">{h.name}</h2>
                  </div>
                  <p className="text-sm font-semibold text-accent-600 mt-3">
                    {h.price_range || "₹999 - ₹4,999"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
