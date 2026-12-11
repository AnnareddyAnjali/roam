import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { PolicyNavPills } from "@/components/layout/PolicyNavPills";

export const metadata: Metadata = buildPageMetadata({
  title: "Cancellation Policy | Roam & Rest",
  description: "Cancellation windows, free cancellation deadlines, and hotel cancellation rules on Roam & Rest.",
  path: "/cancellation-policy",
});

export default function CancellationPolicyPage() {
  return (
    <main className="bg-primary-50/40 py-14 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <PolicyNavPills active="cancellation" />
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold text-primary-600">Cancellation Policy</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Clear guidelines on cancelling or modifying hourly &amp; overnight reservations.
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-5 text-sm text-slate-700 leading-relaxed shadow-sm">
          <div>
            <h2 className="font-bold text-primary-600 text-base mb-1">1. Customer Cancellation</h2>
            <p>Customers may cancel bookings per the property&apos;s cancellation policy displayed during checkout and on the booking voucher.</p>
          </div>
          <div>
            <h2 className="font-bold text-primary-600 text-base mb-1">2. Free Cancellation Window</h2>
            <p>Where Free Cancellation is indicated, cancellations made before the cutoff deadline (typically up to 24 hours prior to overnight check-in or 4 hours prior to hourly check-in) receive a 100% refund.</p>
          </div>
          <div>
            <h2 className="font-bold text-primary-600 text-base mb-1">3. Cancellation After Cutoff / No-Show</h2>
            <p>Cancellations after the free window or no-shows may incur retention charges as specified by the property (such as first-night or slot tariff).</p>
          </div>
          <div>
            <h2 className="font-bold text-primary-600 text-base mb-1">4. Hotel / Vendor Cancellation</h2>
            <p>If a partner hotel cancels a confirmed booking, Roam &amp; Rest refunds 100% of the amount paid to Roam &amp; Rest and assists with finding an alternative property.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
