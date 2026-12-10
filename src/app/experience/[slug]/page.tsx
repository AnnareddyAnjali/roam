import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const dynamic = "force-dynamic";

interface ExpRow {
  id: number;
  title: string;
  slug: string;
  city: string | null;
  price: number;
  duration: string | null;
  short_description: string | null;
  description: string | null;
  image_path: string | null;
  image_alt: string | null;
  meta_title: string | null;
  meta_description: string | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rows = await queryDb<ExpRow>(
    "SELECT * FROM experiences WHERE slug = $1 AND is_active = TRUE LIMIT 1",
    [slug]
  );
  const exp = rows[0];
  if (!exp) {
    return buildPageMetadata({
      title: "Experience Not Found | Roam & Rest",
      description: "Curated hotel experiences.",
      path: `/experience/${slug}`,
      isIndexed: false,
    });
  }
  return buildPageMetadata({
    title: exp.meta_title || `${exp.title} | Roam & Rest`,
    description: exp.meta_description || exp.short_description || exp.title,
    path: `/experience/${exp.slug}`,
    ogImage: exp.image_path,
  });
}

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rows = await queryDb<ExpRow>(
    "SELECT * FROM experiences WHERE slug = $1 AND is_active = TRUE LIMIT 1",
    [slug]
  );
  const exp = rows[0];
  if (!exp) notFound();

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Experiences", url: "/experiences" },
          { name: exp.title, url: `/experience/${exp.slug}` },
        ]}
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase text-accent-600">
          {exp.city} · {exp.duration}
        </p>
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">{exp.title}</h1>
        <p className="text-xl font-bold text-accent-600">
          ₹{Number(exp.price).toLocaleString("en-IN")}
        </p>
      </div>

      {exp.image_path && (
        <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden">
          <OptimizedImage
            src={exp.image_path}
            alt={exp.image_alt || exp.title}
            fill
            priority
            className="object-cover"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
          <h2 className="text-xl font-bold text-primary-600">Experience Details</h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-line">
            {exp.description || exp.short_description}
          </p>
        </div>
        <div>
          <EnquiryForm sourcePage={`/experience/${exp.slug}`} />
        </div>
      </div>
    </main>
  );
}
