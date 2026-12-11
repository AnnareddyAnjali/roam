import type { Metadata } from "next";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { PolicyNavPills } from "@/components/layout/PolicyNavPills";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("faq");
  return buildPageMetadata({
    title: seo?.meta_title || "Help & FAQs | Roam & Rest",
    description:
      seo?.meta_description ||
      "Answers to common questions about hourly hotel bookings, couple-friendly check-ins, Pay Partial, and cancellations.",
    path: "/faq",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
  });
}

const FAQS = [
  ["What is Roam & Rest?", "Roam & Rest is an online platform where customers can discover and book hotels and accommodation for hourly and overnight stays."],
  ["Can I book a hotel for a few hours?", "Yes. You can book hourly stays (3h, 6h, 9h, or 12h) at participating hotels where hourly booking options are available."],
  ["Can I book an overnight stay?", "Yes. Overnight stays are available at participating properties across India."],
  ["Can a hotel cancel my confirmed booking?", "Yes. A hotel/property may cancel a confirmed booking due to operational reasons. If the hotel cancels your booking, Roam & Rest will refund the full amount you paid to Roam & Rest for that booking."],
  ["What if the hotel cancels after I have paid?", "If the hotel cancels before check-in, Roam & Rest will process a 100% refund of the amount paid to Roam & Rest."],
  ["Will Roam & Rest compensate me for additional expenses caused by a hotel cancellation?", "Roam & Rest will refund the amount paid to Roam & Rest for the affected booking. Additional compensation is not guaranteed and is subject to applicable law."],
  ["What is \"Pay Partial\"?", "\"Pay Partial\" means you pay part of the booking amount through Roam & Rest and pay the remaining amount directly at the hotel/property."],
  ["What happens if I pay the remaining amount at the hotel?", "Keep your payment receipt or proof of payment. If there is a problem with the confirmed booking after check-in, Roam & Rest will investigate and assist with resolving eligible disputes."],
  ["What if the hotel takes my payment but does not provide the room?", "Contact Roam & Rest customer support immediately with your payment receipt and booking confirmation."],
  ["Can I cancel my booking?", "Yes, where cancellation is permitted under the applicable booking policy shown during checkout and on your voucher."],
  ["Are all bookings refundable?", "No. Some promotional rates may be partially refundable or non-refundable. Conditions are displayed before you complete your booking."],
  ["What happens if I don't reach the hotel?", "If you do not check in within the applicable check-in period, your booking may be treated as a no-show."],
  ["When will I receive my refund?", "Once Roam & Rest initiates an approved refund, it typically reflects within 5–7 business days depending on your bank or payment gateway."],
  ["Can I change my booking?", "Booking modifications may be possible depending on the hotel, availability, and booking conditions."],
  ["What documents do I need at check-in?", "Hotels require a valid government-issued photo ID (Aadhaar, Passport, Driving License, or Voter ID)."],
  ["Does every hotel allow couples?", "Hotel policies differ. Properties marked Couple Friendly welcome adult couples with valid government IDs."],
  ["Can I check in early or check out late?", "This depends on the hotel's availability and policies. Additional charges may apply."],
  ["What if I have a problem at the hotel?", "Contact Roam & Rest customer support immediately with your booking details and Ticket ID."],
  ["Who provides the hotel room?", "The accommodation is provided by the respective partner hotel/property. Roam & Rest facilitates the booking."],
  ["How can I contact Roam & Rest?", "You can contact Roam & Rest via our Contact Us page, Support Tickets dashboard, WhatsApp, or email."],
];

export default async function FaqPage() {
  const seo = await getSeoPage("faq");

  return (
    <main className="bg-primary-50/40 py-14 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <BreadcrumbSchema
          items={[
            { name: "Home", url: "/" },
            { name: "FAQs", url: "/faq" },
          ]}
        />
        <PolicyNavPills active="faq" />

        <div className="text-center space-y-2 mb-8">
          <span className="inline-block px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-xs font-bold uppercase tracking-wider">
            Help &amp; Knowledge Base
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-primary-600">
            {seo?.h1_title || "Frequently Asked Questions"}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            Everything you need to know about booking hourly and overnight stays, check-in rules, policies, and payment methods on Roam &amp; Rest.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map(([q, a], idx) => (
            <details
              key={q}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 group"
            >
              <summary className="font-semibold text-primary-600 cursor-pointer list-none flex items-center justify-between text-sm sm:text-base">
                <span>
                  {idx + 1}. {q}
                </span>
                <span className="text-accent-500 font-bold ml-4">+</span>
              </summary>
              <p className="text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
                {a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}
