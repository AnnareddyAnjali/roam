import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { PolicyNavPills } from "@/components/layout/PolicyNavPills";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund Policy | Roam & Rest",
  description: "Roam & Rest refund timelines, Pay Partial disputes, and processing guidelines.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <main className="bg-primary-50/40 py-14 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <PolicyNavPills active="refund" />
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold text-primary-600">Refund Policy</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Transparent refund timelines and payment reconciliation rules.
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-5 text-sm text-slate-700 leading-relaxed shadow-sm">
          <div>
            <h2 className="font-bold text-primary-600 text-base mb-1">1. Refund Processing Time</h2>
            <p>Eligible cancellations are refunded to the original payment method within 5–7 business days, subject to your bank or payment provider.</p>
          </div>
          <div>
            <h2 className="font-bold text-primary-600 text-base mb-1">2. Pay Partial &amp; Pay at Hotel</h2>
            <p>For Pay Partial bookings, refunds apply to the advance paid through Roam &amp; Rest per cancellation rules. Keep property receipts for any balance paid at check-in.</p>
          </div>
          <div>
            <h2 className="font-bold text-primary-600 text-base mb-1">3. Support &amp; Disputes</h2>
            <p>If you experience any issue with a refund, raise a Support Ticket from your dashboard or contact support@roamandrest.in with your Booking ID.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
