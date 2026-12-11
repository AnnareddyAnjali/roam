import Link from "next/link";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { HotelsFilterView, type FilterableHotel } from "@/components/hotels/HotelsFilterView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("hotels");
  return buildPageMetadata({
    title: seo?.meta_title || "All Hotels & Flexible Stays in India | Roam & Rest",
    description:
      seo?.meta_description ||
      "Browse verified hourly and overnight hotels across India. Filter by payment option, city, nearby area, AC/Non-AC, room type, and veg/non-veg.",
    path: "/hotels",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
  });
}

export default async function HotelsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q, type } = await searchParams;
  const [seo, destinations, hotels] = await Promise.all([
    getSeoPage("hotels"),
    queryDb<{ id: number; name: string; slug: string }>(
      "SELECT id, name, slug FROM destinations WHERE is_active = TRUE ORDER BY display_order ASC"
    ),
    queryDb<FilterableHotel>(`
      SELECT
        h.id, h.name, h.slug, h.city, h.city_slug, h.address, h.rating, h.price_range,
        h.amenities, h.images, h.couple_friendly, h.local_id_accepted,
        h.offers_hourly, h.offers_overnight, h.ac_type, h.food_type, h.payment_type, h.nearby_location,
        COALESCE(MIN(LEAST(COALESCE(r.rate_3h, r.hourly_rate), r.daily_rate)), 1199) AS min_price,
        COALESCE(ARRAY_AGG(DISTINCT r.room_type) FILTER (WHERE r.room_type IS NOT NULL), '{}') AS room_types
      FROM hotels h
      LEFT JOIN rooms r ON r.hotel_id = h.id
      WHERE h.is_active = TRUE
      GROUP BY h.id
      ORDER BY h.rating DESC
    `),
  ]);

  return (
    <main className="max-w-7xl mx-auto px-4 py-10 space-y-8">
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
          Filter by city, nearby area, payment option, AC/Non-AC, room type, and veg/non-veg dining.
        </p>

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

      <HotelsFilterView
        hotels={hotels}
        initialQuery={q || ""}
        initialType={type || "all"}
      />
    </main>
  );
}
