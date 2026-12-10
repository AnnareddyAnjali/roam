import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Cancellation Policy | Roam & Rest",
  description: "Cancellation windows and charges for hourly and overnight hotel bookings.",
  path: "/cancellation-policy",
});

export default function CancellationPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-primary-600">Cancellation Policy</h1>
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-4 text-sm text-slate-700 leading-relaxed">
        <p>Free cancellation is available up to 24 hours before check-in for overnight stays and up to 4 hours before check-in for hourly stays, unless otherwise stated on the property page.</p>
        <p>No-shows or last-minute cancellations may incur a one-slot or first-night retention charge.</p>
      </div>
    </main>
  );
}
