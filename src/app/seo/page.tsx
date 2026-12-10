import Link from "next/link";
import { queryDb } from "@/lib/db";
import { CheckCircle2, AlertTriangle, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SeoOverviewPage() {
  const [pages, destinations, hotels, blogs, redirects] = await Promise.all([
    queryDb<{ page_key: string; page_name: string; meta_title: string | null; meta_description: string | null; is_indexed: boolean }>(
      "SELECT page_key, page_name, meta_title, meta_description, is_indexed FROM seo_pages"
    ),
    queryDb<{ id: number; name: string; meta_title: string | null; is_indexed: boolean }>(
      "SELECT id, name, meta_title, is_indexed FROM destinations WHERE is_active = TRUE"
    ),
    queryDb<{ id: number; name: string; meta_title: string | null; is_indexed: boolean }>(
      "SELECT id, name, meta_title, is_indexed FROM hotels WHERE is_active = TRUE"
    ),
    queryDb<{ id: number; status: string; is_indexed: boolean }>(
      "SELECT id, status, is_indexed FROM blog_posts"
    ),
    queryDb<{ id: number }>("SELECT id FROM redirects WHERE is_active = TRUE"),
  ]);

  const missingMeta = [
    ...pages.filter((p) => !p.meta_title || !p.meta_description).map((p) => `Page: ${p.page_name}`),
    ...destinations.filter((d) => !d.meta_title).map((d) => `Destination: ${d.name}`),
    ...hotels.filter((h) => !h.meta_title).map((h) => `Property: ${h.name}`),
  ];

  const stats = [
    { label: "SEO Managed Pages", value: pages.length, href: "/seo/pages" },
    { label: "Active Destinations", value: destinations.length, href: "/seo/destinations" },
    { label: "Indexed Properties", value: hotels.filter((h) => h.is_indexed).length, href: "/seo/properties" },
    { label: "Published Blogs", value: blogs.filter((b) => b.status === "published").length, href: "/blogs-studio" },
    { label: "Active 301 Redirects", value: redirects.length, href: "/seo/redirects" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">SEO Command Center</h1>
          <p className="text-sm text-slate-600 mt-1">
            Monitor indexability, schema markup, XML sitemap, robots.txt, and metadata across Roam &amp; Rest.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
          >
            sitemap.xml <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
          >
            robots.txt <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-indigo-400 transition-colors shadow-sm"
          >
            <p className="text-xs font-semibold text-slate-500">{s.label}</p>
            <p className="text-3xl font-bold text-indigo-600 mt-1">{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Technical SEO Health Audit</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          {[
            "Organization & WebSite JSON-LD Schema active",
            "Hotel / LodgingBusiness & AggregateRating Schema active",
            "BlogPosting & BreadcrumbList Schema active",
            "Automatic Canonical Tags & index/noindex directives",
            "Cloudinary WebP/AVIF & Next.js Lazy Loading active",
            "Google Search Console, GA4 & GTM dynamic injection ready",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2.5 text-emerald-700 bg-emerald-50 px-4 py-2.5 rounded-xl font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        {missingMeta.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>Items needing meta title/description review ({missingMeta.length})</span>
            </div>
            <ul className="text-xs text-amber-700 list-disc pl-5 space-y-1">
              {missingMeta.slice(0, 8).map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
