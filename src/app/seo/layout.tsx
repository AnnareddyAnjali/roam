"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Globe2,
  FileText,
  MapPin,
  Building2,
  ArrowRightLeft,
  Settings,
  Newspaper,
  ShieldCheck,
  LogOut,
  ExternalLink,
} from "lucide-react";

const SEO_NAV = [
  { href: "/seo", label: "SEO Health Overview", icon: Globe2 },
  { href: "/seo/pages", label: "Pages & Headings (H1–H3)", icon: FileText },
  { href: "/seo/destinations", label: "Destination Pages SEO", icon: MapPin },
  { href: "/seo/properties", label: "Property Pages & Alt Texts", icon: Building2 },
  { href: "/seo/redirects", label: "301 / 302 Redirects", icon: ArrowRightLeft },
  { href: "/seo/settings", label: "Google, Sitemap & Robots", icon: Settings },
];

export default function SeoPortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/seo/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    router.push("/seo/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 bg-gradient-to-b from-indigo-950 to-slate-900 text-white rounded-3xl p-5 shadow-lg h-fit space-y-5">
          <div className="pb-4 border-b border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
              Independent Workspace
            </span>
            <h2 className="text-xl font-bold mt-0.5">SEO Command Center</h2>
            <p className="text-xs text-slate-400 mt-1">
              Manage metadata, headings, slugs, canonicals &amp; Google tools without developer support.
            </p>
          </div>

          <nav className="space-y-1">
            {SEO_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-white/10 space-y-2">
            <Link
              href="/blogs-studio"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Newspaper className="w-4 h-4" /> Open Blogs Studio
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/admin"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium bg-white/5 text-slate-300 hover:bg-white/10 transition-colors"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Admin Portal
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </aside>

        <section className="lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
