import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { PolicyNavPills } from "@/components/layout/PolicyNavPills";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy | Roam & Rest",
  description: "How Roam & Rest collects, uses, and protects your personal and booking data.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-primary-50/40 py-14 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <PolicyNavPills active="privacy" />
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold text-primary-600">Privacy Policy</h1>
        </div>
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-4 text-sm text-slate-700 leading-relaxed shadow-sm">
          <p>Roam &amp; Rest respects your privacy. We collect only the information required to confirm your reservation, issue vouchers/invoices, and provide customer support.</p>
          <p>Guest details are shared solely with the booked property partner for check-in verification and are never sold to third parties.</p>
        </div>
      </div>
    </main>
  );
}
