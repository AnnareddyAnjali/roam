"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Newspaper, Globe2, ShieldCheck, ExternalLink, LogOut } from "lucide-react";

export default function BlogsStudioLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    router.push("/seo/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 bg-gradient-to-b from-rose-950 to-slate-900 text-white rounded-3xl p-5 shadow-lg h-fit space-y-5">
          <div className="pb-4 border-b border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-300">
              Editorial CMS
            </span>
            <h2 className="text-xl font-bold mt-0.5 flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-rose-400" /> Blogs Studio
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Create, edit, save drafts, schedule daily/weekly posts, attach tags &amp; internal links.
            </p>
          </div>

          <nav className="space-y-1.5 text-sm">
            <Link
              href="/blogs-studio"
              className="block px-3.5 py-2.5 rounded-xl bg-rose-600 text-white font-semibold"
            >
              All Articles &amp; Scheduler
            </Link>
            <Link
              href="/blog"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-200 hover:bg-white/10"
            >
              <span>View Live Blog</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </nav>

          <div className="pt-4 border-t border-white/10 space-y-2">
            <Link
              href="/seo"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30"
            >
              <span className="flex items-center gap-2">
                <Globe2 className="w-4 h-4" /> SEO Portal
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/admin"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium bg-white/5 text-slate-300 hover:bg-white/10"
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
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </aside>

        <section className="lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
