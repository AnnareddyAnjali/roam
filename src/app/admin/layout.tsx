"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Handshake,
  BedDouble,
  CalendarDays,
  Receipt,
  Tag,
  Users,
  Star,
  Headphones,
  Image as ImageIcon,
  MapPin,
  Ticket,
  ShieldCheck,
  Settings,
  Mail,
  BarChart3,
  History,
  Globe2,
  Newspaper,
  LogOut,
  ExternalLink,
} from "lucide-react";

const ADMIN_GROUPS = [
  {
    title: "Operations",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/vendors", label: "Vendors & Partners", icon: Handshake },
      { href: "/admin/vendor-requests", label: "Vendor Requests Inbox", icon: Mail },
      { href: "/admin/properties", label: "Manage Hotels", icon: Building2 },
      { href: "/admin/room-types", label: "Room Types", icon: BedDouble },
      { href: "/admin/inventory", label: "Inventory Calendar", icon: CalendarDays },
      { href: "/admin/bookings", label: "Bookings & Refunds", icon: Receipt },
      { href: "/admin/vouchers", label: "Vouchers & Invoices", icon: Receipt },
    ],
  },
  {
    title: "Engagement & Catalog",
    items: [
      { href: "/admin/experiences", label: "Experiences", icon: MapPin },
      { href: "/admin/taxonomy", label: "Amenities & Labels", icon: Tag },
      { href: "/admin/banners", label: "Banners & Promo Ads", icon: ImageIcon },
      { href: "/admin/destinations", label: "Popular Cities", icon: MapPin },
      { href: "/admin/coupons", label: "Coupons", icon: Ticket },
      { href: "/admin/reviews", label: "Guest Reviews", icon: Star },
    ],
  },
  {
    title: "Users & Support",
    items: [
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/roles", label: "Roles & Permissions", icon: ShieldCheck },
      { href: "/admin/support", label: "Support & Messages", icon: Headphones },
    ],
  },
  {
    title: "Reports & Governance",
    items: [
      { href: "/admin/reports", label: "Reports & Analytics", icon: BarChart3 },
      { href: "/admin/mail-templates", label: "Mail Templates", icon: Mail },
      { href: "/admin/settings", label: "System Settings", icon: Settings },
      { href: "/admin/audit-logs", label: "Audit Logs", icon: History },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 bg-dark text-white rounded-3xl p-5 shadow-xl h-fit space-y-5">
          <div className="pb-4 border-b border-slate-800">
            <span className="text-[11px] font-bold uppercase tracking-widest text-accent-500">
              Platform Control
            </span>
            <h2 className="text-xl font-bold mt-0.5">Roam &amp; Rest Admin</h2>
            <p className="text-xs text-slate-400 mt-1">admin@roamrest.com</p>
          </div>

          <div className="space-y-4">
            {ADMIN_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? "bg-accent-500 text-white shadow"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Dedicated Studios
            </p>
            <Link
              href="/seo"
              className="flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30"
            >
              <span className="flex items-center gap-2">
                <Globe2 className="w-4 h-4" /> SEO Portal
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/blogs-studio"
              className="flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold bg-rose-500/20 text-rose-200 hover:bg-rose-500/30"
            >
              <span className="flex items-center gap-2">
                <Newspaper className="w-4 h-4" /> Blogs Studio
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </aside>

        <section className="lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
