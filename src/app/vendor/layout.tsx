"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  CalendarDays,
  PlusCircle,
  Wallet,
  Star,
  RotateCcw,
  MessageSquare,
  LogOut,
} from "lucide-react";

const VENDOR_NAV = [
  { href: "/vendor", label: "Dashboard & Bookings", icon: LayoutDashboard },
  { href: "/vendor/properties", label: "Assigned Properties", icon: Building2 },
  { href: "/vendor/rooms", label: "Rooms & Tariffs", icon: BedDouble },
  { href: "/vendor/inventory", label: "Inventory Calendar", icon: CalendarDays },
  { href: "/vendor/bookings/create", label: "Walk-in Booking", icon: PlusCircle },
  { href: "/vendor/revenue", label: "Revenue & Commission", icon: Wallet },
  { href: "/vendor/reviews", label: "Guest Reviews", icon: Star },
  { href: "/vendor/refunds", label: "Refunds", icon: RotateCcw },
  { href: "/vendor/tickets", label: "Support Tickets", icon: MessageSquare },
  { href: "/vendor/messages", label: "Admin Messages", icon: MessageSquare },
];

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/vendor/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    router.push("/vendor/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 bg-gradient-to-b from-emerald-950 to-slate-900 text-white rounded-3xl p-5 shadow-lg h-fit space-y-5">
          <div className="pb-4 border-b border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
              Vendor &amp; Front Desk
            </span>
            <h2 className="text-xl font-bold mt-0.5">Partner Portal</h2>
            <p className="text-xs text-slate-300 mt-1">
              Manage assigned properties, rooms, inventory, check-ins, and net earnings.
            </p>
          </div>

          <nav className="space-y-1">
            {VENDOR_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-600 text-white shadow"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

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
