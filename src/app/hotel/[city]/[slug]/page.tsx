import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { HotelSchema, BreadcrumbSchema } from "@/components/seo/JsonLd";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { BookingForm } from "@/components/booking/BookingForm";
import { MapPin, Star, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

interface HotelRow {
  id: number;
  name: string;
  slug: string;
  city: string;
  city_slug: string;
  address: string;
  description: string | null;
  h1_title: string | null;
  h2_subtitle: string | null;
  h3_highlights: string | null;
  rating: number;
  review_count: number;
  price_range: string | null;
  amenities: string[];
  images: Array<{ url: string; alt?: string; caption?: string }>;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  is_indexed: boolean;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; slug: string }>;
}): Promise<Metadata> {
  const { city, slug } = await params;
  const rows = await queryDb<HotelRow>(
    "SELECT * FROM hotels WHERE city_slug = $1 AND slug = $2 AND is_active = TRUE LIMIT 1",
    [city, slug]
  );
  const hotel = rows[0];
  if (!hotel) {
    return buildPageMetadata({
      title: "Property Not Found | Roam & Rest",
      description: "Explore verified hourly and overnight hotels across India.",
      path: `/hotel/${city}/${slug}`,
      isIndexed: false,
    });
  }

  const firstImage = Array.isArray(hotel.images) ? hotel.images[0]?.url : undefined;
  return buildPageMetadata({
    title: hotel.meta_title || `${hotel.name} in ${hotel.city} | Roam & Rest`,
    description:
      hotel.meta_description ||
      hotel.description ||
      `Book ${hotel.name} in ${hotel.city} for hourly or overnight stays.`,
    path: `/hotel/${hotel.city_slug}/${hotel.slug}`,
    canonicalUrl: hotel.canonical_url,
    isIndexed: hotel.is_indexed,
    ogImage: firstImage,
  });
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ city: string; slug: string }>;
}) {
  const { city, slug } = await params;
  const rows = await queryDb<HotelRow>(
    "SELECT * FROM hotels WHERE city_slug = $1 AND slug = $2 AND is_active = TRUE LIMIT 1",
    [city, slug]
  );
  const hotel = rows[0];
  if (!hotel) notFound();

  const [rooms, reviews] = await Promise.all([
    queryDb<{
      id: number;
      room_type: string;
      hourly_rate: number;
      daily_rate: number;
      rate_3h: number | null;
      rate_6h: number | null;
      rate_12h: number | null;
    }>("SELECT id, room_type, hourly_rate, daily_rate, rate_3h, rate_6h, rate_12h FROM rooms WHERE hotel_id = $1", [
      hotel.id,
    ]),
    queryDb<{
      id: number;
      author_name: string;
      rating: number;
      title: string | null;
      comment: string;
      created_at: string;
    }>(
      "SELECT id, author_name, rating, title, comment, created_at FROM reviews WHERE hotel_id = $1 AND is_approved = TRUE ORDER BY created_at DESC LIMIT 10",
      [hotel.id]
    ),
  ]);

  const images = Array.isArray(hotel.images) ? hotel.images : [];
  const amenities = Array.isArray(hotel.amenities) ? hotel.amenities : [];

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: `Hotels in ${hotel.city}`, url: `/hotels/${hotel.city_slug}` },
          { name: hotel.name, url: `/hotel/${hotel.city_slug}/${hotel.slug}` },
        ]}
      />
      <HotelSchema
        name={hotel.name}
        description={hotel.description || hotel.name}
        address={hotel.address}
        city={hotel.city}
        url={`/hotel/${hotel.city_slug}/${hotel.slug}`}
        images={images.map((i) => i.url)}
        priceRange={hotel.price_range || undefined}
        rating={Number(hotel.rating)}
        reviewCount={hotel.review_count || reviews.length}
        amenities={amenities}
        reviews={reviews.map((r) => ({
          author: r.author_name,
          rating: r.rating,
          comment: r.comment,
          date: new Date(r.created_at).toISOString().split("T")[0],
        }))}
      />

      {/* Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-accent-500" />
            {hotel.address}
          </span>
          <span className="flex items-center gap-1 font-semibold text-amber-600">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            {Number(hotel.rating).toFixed(1)} ({hotel.review_count || reviews.length} reviews)
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">
          {hotel.h1_title || hotel.name}
        </h1>
        {hotel.h2_subtitle && (
          <h2 className="text-lg text-slate-600 font-medium">{hotel.h2_subtitle}</h2>
        )}
      </div>

      {/* Gallery */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {images.map((img, idx) => (
            <div key={idx} className="relative h-64 md:h-80 rounded-2xl overflow-hidden bg-slate-200">
              <OptimizedImage
                src={img.url}
                alt={img.alt || `${hotel.name} photo ${idx + 1}`}
                fill
                priority={idx === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Details + Booking Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
            <h2 className="text-xl font-bold text-primary-600">About This Property</h2>
            {hotel.h3_highlights && (
              <h3 className="text-sm font-semibold text-accent-600">{hotel.h3_highlights}</h3>
            )}
            <p className="text-slate-700 leading-relaxed">{hotel.description}</p>
          </section>

          {amenities.length > 0 && (
            <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <h2 className="text-xl font-bold text-primary-600">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {amenities.map((a) => (
                  <div key={a} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{a}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {reviews.length > 0 && (
            <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <h2 className="text-xl font-bold text-primary-600">Guest Reviews</h2>
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-primary-600 text-sm">
                        {r.author_name}
                      </span>
                      <span className="text-xs font-semibold text-amber-600">
                        ★ {r.rating}/5
                      </span>
                    </div>
                    {r.title && <p className="text-sm font-medium mt-1">{r.title}</p>}
                    <p className="text-sm text-slate-600 mt-0.5">{r.comment}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div>
          <BookingForm hotelId={hotel.id} hotelName={hotel.name} rooms={rooms} />
        </div>
      </div>
    </main>
  );
}
