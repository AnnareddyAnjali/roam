import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund Policy | Roam & Rest",
  description: "Roam & Rest refund timelines and eligibility for cancelled hotel bookings.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-primary-600">Refund Policy</h1>
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-4 text-sm text-slate-700 leading-relaxed">
        <p>Eligible cancellations are refunded to the original payment method within 5–7 business days.</p>
        <p>For assistance with a delayed refund, please raise a ticket from your User Dashboard or contact hello@roamandrest.in.</p>
      </div>
    </main>
  );
}
