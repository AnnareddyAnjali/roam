import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { MapPin, Star } from "lucide-react";

export const dynamic = "force-dynamic";

interface DestinationRow {
  id: number;
  name: string;
  slug: string;
  state: string | null;
  tagline: string | null;
  description: string | null;
  h1_title: string | null;
  h2_subtitle: string | null;
  h3_highlights: string | null;
  hero_image: string | null;
  hero_image_alt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  is_indexed: boolean;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const rows = await queryDb<DestinationRow>(
    "SELECT * FROM destinations WHERE slug = $1 AND is_active = TRUE LIMIT 1",
    [city]
  );
  const dest = rows[0];
  if (!dest) {
    return buildPageMetadata({
      title: `Hotels in ${city} | Roam & Rest`,
      description: `Book hourly and overnight hotels in ${city}.`,
      path: `/hotels/${city}`,
    });
  }

  return buildPageMetadata({
    title: dest.meta_title || `Hotels in ${dest.name} | Roam & Rest`,
    description:
      dest.meta_description ||
      dest.description ||
      `Book verified hourly and overnight hotels in ${dest.name}.`,
    path: `/hotels/${dest.slug}`,
    canonicalUrl: dest.canonical_url,
    isIndexed: dest.is_indexed,
    ogImage: dest.hero_image,
  });
}

export default async function DestinationPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const destRows = await queryDb<DestinationRow>(
    "SELECT * FROM destinations WHERE slug = $1 AND is_active = TRUE LIMIT 1",
    [city]
  );
  const dest = destRows[0];
  if (!dest) notFound();

  const hotels = await queryDb<{
    id: number;
    name: string;
    slug: string;
    city: string;
    city_slug: string;
    address: string;
    rating: number;
    price_range: string | null;
    images: Array<{ url: string; alt?: string }>;
  }>(
    "SELECT id, name, slug, city, city_slug, address, rating, price_range, images FROM hotels WHERE city_slug = $1 AND is_active = TRUE ORDER BY rating DESC",
    [dest.slug]
  );

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Hotels", url: "/hotels" },
          { name: `Hotels in ${dest.name}`, url: `/hotels/${dest.slug}` },
        ]}
      />

      {/* Destination Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-primary-600 text-white">
        {dest.hero_image && (
          <div className="absolute inset-0 opacity-35">
            <OptimizedImage
              src={dest.hero_image}
              alt={dest.hero_image_alt || `Hotels in ${dest.name}`}
              fill
              priority
              className="object-cover"
            />
          </div>
        )}
        <div className="relative p-8 md:p-12 space-y-3 max-w-3xl">
          <p className="text-xs uppercase tracking-widest text-accent-100 font-semibold">
            {dest.state || "India"}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold">
            {dest.h1_title || `Hotels in ${dest.name}`}
          </h1>
          {dest.h2_subtitle && (
            <h2 className="text-lg md:text-xl font-medium text-slate-100">
              {dest.h2_subtitle}
            </h2>
          )}
          {dest.h3_highlights && (
            <h3 className="text-sm text-accent-100 font-medium">{dest.h3_highlights}</h3>
          )}
          <p className="text-slate-200 text-sm md:text-base pt-1">{dest.description}</p>
        </div>
      </section>

      {/* Property Grid */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-primary-600">
          Available Properties in {dest.name} ({hotels.length})
        </h2>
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
                    <h3 className="font-bold text-lg text-primary-600">{h.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{h.address}</p>
                  </div>
                  <p className="text-sm font-semibold text-accent-600 mt-3">
                    {h.price_range || "₹999 - ₹4,999"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
