import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions | Roam & Rest",
  description: "Read Roam & Rest's terms and conditions for hourly and overnight hotel bookings.",
  path: "/terms-and-conditions",
});

export default function TermsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-primary-600">Terms &amp; Conditions</h1>
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-4 text-sm text-slate-700 leading-relaxed">
        <p>By booking through Roam &amp; Rest, you agree to provide accurate guest details and present a valid government-issued photo ID at check-in.</p>
        <p>Hourly stays are strictly valid for the selected slot duration (3h, 6h, 9h, or 12h). Extensions are subject to room availability and prevailing property tariffs.</p>
        <p>Unmarried adult couples are welcome at properties marked as Couple-Friendly, subject to local regulations and valid ID verification for all guests.</p>
      </div>
    </main>
  );
}
