"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, Hotel } from "lucide-react";

interface CurrentUser {
  userId: number;
  fullName: string;
  email: string;
  role: string;
}

export function SiteHeader() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user || null))
      .catch(() => setUser(null));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="bg-primary-600/95 backdrop-blur-md text-white sticky top-0 z-50 shadow-lg border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-xl tracking-tight">
          <span className="bg-gradient-to-br from-accent-500 to-accent-600 p-2 rounded-xl shadow">
            <Hotel className="w-5 h-5 text-white" />
          </span>
          <span>
            Roam <span className="text-accent-500">&amp;</span> Rest
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
          <Link href="/hotels" className="hover:text-accent-500 transition-colors">
            Hotels
          </Link>
          <Link href="/experiences" className="hover:text-accent-500 transition-colors">
            Experiences
          </Link>
          <Link href="/blog" className="hover:text-accent-500 transition-colors">
            Blog
          </Link>
          <Link href="/list-your-property" className="hover:text-accent-500 transition-colors">
            List your property
          </Link>
          <Link href="/contact-us" className="hover:text-accent-500 transition-colors">
            Contact Us
          </Link>

          <div className="flex items-center gap-2 ml-2 pl-4 border-l border-white/15">
            {user ? (
              <>
                {(user.role === "admin" || user.role === "seo_editor") && (
                  <>
                    <Link
                      href="/seo"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                    >
                      SEO
                    </Link>
                    <Link
                      href="/blogs-studio"
                      className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Blogs CMS
                    </Link>
                  </>
                )}
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="bg-accent-500 hover:bg-accent-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Admin Portal
                  </Link>
                )}
                {["hotel_admin", "receptionist", "desk"].includes(user.role) && (
                  <Link
                    href="/vendor"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Vendor Desk
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="bg-white text-primary-600 px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors"
                >
                  {user.fullName.split(" ")[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="bg-white/15 hover:bg-white/25 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="bg-white text-primary-600 px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors"
                >
                  Register
                </Link>
                <Link
                  href="/login"
                  className="bg-white text-primary-600 px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/vendor/login"
                  className="border border-emerald-400/50 text-emerald-200 hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                >
                  Vendor
                </Link>
                <Link
                  href="/seo/login"
                  className="border border-indigo-400/50 text-indigo-200 hover:bg-indigo-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                >
                  SEO
                </Link>
                <Link
                  href="/admin/login"
                  className="bg-accent-500 hover:bg-accent-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                >
                  Admin
                </Link>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 rounded hover:bg-white/10"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-primary-700 px-4 pb-4 space-y-2 text-sm font-medium">
          <Link href="/hotels" onClick={() => setOpen(false)} className="block py-2 border-b border-white/10">
            Hotels
          </Link>
          <Link href="/experiences" onClick={() => setOpen(false)} className="block py-2 border-b border-white/10">
            Experiences
          </Link>
          <Link href="/blog" onClick={() => setOpen(false)} className="block py-2 border-b border-white/10">
            Blog
          </Link>
          <Link href="/list-your-property" onClick={() => setOpen(false)} className="block py-2 border-b border-white/10">
            List your property
          </Link>
          <Link href="/contact-us" onClick={() => setOpen(false)} className="block py-2 border-b border-white/10">
            Contact Us
          </Link>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Link href="/login" onClick={() => setOpen(false)} className="text-center bg-white text-primary-600 py-2 rounded-lg font-semibold">
              User Sign in
            </Link>
            <Link href="/vendor/login" onClick={() => setOpen(false)} className="text-center bg-emerald-600 text-white py-2 rounded-lg font-semibold">
              Vendor Portal
            </Link>
            <Link href="/seo/login" onClick={() => setOpen(false)} className="text-center bg-indigo-600 text-white py-2 rounded-lg font-semibold">
              SEO Portal
            </Link>
            <Link href="/admin/login" onClick={() => setOpen(false)} className="text-center bg-accent-500 text-white py-2 rounded-lg font-semibold">
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
