import type { Metadata } from "next";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("faq");
  return buildPageMetadata({
    title: seo?.meta_title || "Help & FAQs | Roam & Rest",
    description:
      seo?.meta_description ||
      "Answers to common questions about hourly hotel bookings, couple-friendly check-ins, and cancellations.",
    path: "/faq",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
  });
}

const FAQS = [
  {
    q: "How do hourly hotel bookings work on Roam & Rest?",
    a: "Choose your city, check-in date, check-in time, and duration (3, 6, 9, or 12 hours). You only pay for the hours you book instead of a full 24-hour tariff.",
  },
  {
    q: "Are properties couple-friendly?",
    a: "Yes. Verified couple-friendly properties welcome adult couples with valid government-issued photo IDs for both guests.",
  },
  {
    q: "What ID proof is required at check-in?",
    a: "A valid government-issued photo ID such as Aadhaar, Passport, Driving License, or Voter ID is accepted at all partner hotels.",
  },
  {
    q: "How do cancellations and refunds work?",
    a: "You can cancel confirmed bookings from your User Dashboard. Refunds are processed to your original payment method per the property's cancellation window.",
  },
];

export default async function FaqPage() {
  const seo = await getSeoPage("faq");

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "FAQs", url: "/faq" },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">
          {seo?.h1_title || "Frequently Asked Questions"}
        </h1>
        <p className="text-slate-600">
          {seo?.body_content || "Everything you need to know about booking with Roam & Rest."}
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-2">
            <h2 className="font-bold text-lg text-primary-600">{item.q}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
