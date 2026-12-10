import Link from "next/link";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("experiences");
  return buildPageMetadata({
    title: seo?.meta_title || "Curated Hotel Experiences & Daycations | Roam & Rest",
    description:
      seo?.meta_description ||
      "Discover curated daycations, resort experiences, and weekend escapes on Roam & Rest.",
    path: "/experiences",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
  });
}

export default async function ExperiencesPage() {
  const [seo, experiences] = await Promise.all([
    getSeoPage("experiences"),
    queryDb<{
      id: number;
      title: string;
      slug: string;
      city: string | null;
      price: number;
      duration: string | null;
      short_description: string | null;
      image_path: string | null;
      image_alt: string | null;
    }>("SELECT * FROM experiences WHERE is_active = TRUE ORDER BY id DESC"),
  ]);

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Experiences", url: "/experiences" },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">
          {seo?.h1_title || "Curated Stay Experiences & Daycations"}
        </h1>
        <p className="text-slate-600 max-w-2xl">
          {seo?.body_content ||
            "Book pool daycations, boutique dining stays, and weekend retreats across India."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {experiences.map((exp) => (
          <Link
            key={exp.id}
            href={`/experience/${exp.slug}`}
            className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="relative h-48 w-full">
              <OptimizedImage
                src={
                  exp.image_path ||
                  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80"
                }
                alt={exp.image_alt || exp.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="p-5 space-y-2">
              <p className="text-xs font-semibold text-accent-600 uppercase">
                {exp.city} · {exp.duration}
              </p>
              <h2 className="font-bold text-lg text-primary-600">{exp.title}</h2>
              <p className="text-sm text-slate-600 line-clamp-2">{exp.short_description}</p>
              <p className="text-base font-bold text-primary-600 pt-1">
                ₹{Number(exp.price).toLocaleString("en-IN")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
