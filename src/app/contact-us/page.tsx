import type { Metadata } from "next";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("contact");
  return buildPageMetadata({
    title: seo?.meta_title || "Contact Us — 24/7 Hotel Booking Support | Roam & Rest",
    description:
      seo?.meta_description ||
      "Contact Roam & Rest for booking enquiries, customer support, and property partnerships.",
    path: "/contact-us",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
  });
}

export default async function ContactPage() {
  const seo = await getSeoPage("contact");

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Contact Us", url: "/contact-us" },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">
          {seo?.h1_title || "Contact Roam & Rest Support"}
        </h1>
        <p className="text-slate-600">
          {seo?.body_content ||
            "Have a question about a booking or want to list your property? Send us an enquiry."}
        </p>
      </div>
      <EnquiryForm sourcePage="/contact-us" />
    </main>
  );
}
