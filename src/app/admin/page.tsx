import Link from "next/link";
import { queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [kpiRows, recentBookings, pendingPartners] = await Promise.all([
    queryDb<{
      total_users: string;
      total_vendors: string;
      total_properties: string;
      total_rooms: string;
      total_bookings: string;
      gross_revenue: string;
      total_commission: string;
      total_refunds: string;
      pending_partners: string;
      open_tickets: string;
      avg_rating: string;
    }>(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
        (SELECT COUNT(*) FROM users WHERE role IN ('hotel_admin', 'receptionist', 'desk')) AS total_vendors,
        (SELECT COUNT(*) FROM hotels) AS total_properties,
        (SELECT COALESCE(SUM(total_rooms_available), 0) FROM rooms) AS total_rooms,
        (SELECT COUNT(*) FROM bookings) AS total_bookings,
        (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE payment_status = 'completed') AS gross_revenue,
        (SELECT COALESCE(SUM(CASE WHEN commission_amount > 0 THEN commission_amount ELSE total_price * 0.15 END), 0) FROM bookings WHERE payment_status = 'completed') AS total_commission,
        (SELECT COALESCE(SUM(refund_amount), 0) FROM bookings WHERE payment_status = 'refunded') AS total_refunds,
        (SELECT COUNT(*) FROM partner_registrations WHERE status = 'pending') AS pending_partners,
        (SELECT COUNT(*) FROM support_tickets WHERE status != 'resolved') AS open_tickets,
        (SELECT COALESCE(ROUND(AVG(rating), 2), 4.5) FROM hotels WHERE is_active = TRUE) AS avg_rating
    `),
    queryDb<{
      id: number;
      booking_code: string;
      guest_name: string;
      total_price: number;
      booking_status: string;
      hotel_name: string;
    }>(
      `SELECT b.id, b.booking_code, b.guest_name, b.total_price, b.booking_status, h.name AS hotel_name
       FROM bookings b JOIN hotels h ON h.id = b.hotel_id
       ORDER BY b.created_at DESC LIMIT 5`
    ),
    queryDb<{ id: number; property_name: string; city: string; owner_name: string }>(
      "SELECT id, property_name, city, owner_name FROM partner_registrations WHERE status = 'pending' ORDER BY created_at DESC LIMIT 5"
    ),
  ]);

  const k = kpiRows[0];

  const cards = [
    { label: "Total Customers", value: k?.total_users || "0", href: "/admin/users" },
    { label: "Active Vendors", value: k?.total_vendors || "0", href: "/admin/vendors" },
    { label: "Total Properties", value: k?.total_properties || "0", href: "/admin/properties" },
    { label: "Total Rooms", value: k?.total_rooms || "0", href: "/admin/room-types" },
    { label: "Total Bookings", value: k?.total_bookings || "0", href: "/admin/bookings" },
    {
      label: "Gross Revenue",
      value: `₹${Math.round(Number(k?.gross_revenue || 0)).toLocaleString("en-IN")}`,
      href: "/admin/reports",
    },
    {
      label: "Platform Commission",
      value: `₹${Math.round(Number(k?.total_commission || 0)).toLocaleString("en-IN")}`,
      href: "/admin/reports",
    },
    {
      label: "Total Refunds",
      value: `₹${Math.round(Number(k?.total_refunds || 0)).toLocaleString("en-IN")}`,
      href: "/admin/bookings",
    },
    { label: "Pending Approvals", value: k?.pending_partners || "0", href: "/admin/vendors" },
    { label: "Open Tickets", value: k?.open_tickets || "0", href: "/admin/support" },
    { label: "Avg Rating", value: `★ ${k?.avg_rating || "4.5"}`, href: "/admin/reviews" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-600">Platform Admin Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Complete platform governance across vendors, properties, bookings, payments, reports &amp; content.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/seo"
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
          >
            Open SEO Portal →
          </Link>
          <Link
            href="/blogs-studio"
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
          >
            Open Blogs Studio →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-accent-500 transition-colors shadow-sm"
          >
            <p className="text-xs font-semibold uppercase text-slate-500">{c.label}</p>
            <p className="text-2xl font-bold text-primary-600 mt-1">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-primary-600">Recent Bookings</h2>
            <Link href="/admin/bookings" className="text-xs font-semibold text-accent-600 hover:underline">
              View All
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {recentBookings.map((b) => (
                <div key={b.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-primary-600">
                      {b.booking_code} — {b.guest_name}
                    </p>
                    <p className="text-xs text-slate-500">{b.hotel_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">₹{Number(b.total_price).toLocaleString("en-IN")}</p>
                    <p className="text-[11px] uppercase font-semibold text-emerald-700">{b.booking_status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-primary-600">Pending Partner Registrations</h2>
            <Link href="/admin/vendors" className="text-xs font-semibold text-accent-600 hover:underline">
              Manage Vendors
            </Link>
          </div>
          {pendingPartners.length === 0 ? (
            <p className="text-sm text-slate-500">No pending partner requests.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {pendingPartners.map((p) => (
                <div key={p.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-primary-600">{p.property_name}</p>
                    <p className="text-xs text-slate-500">{p.owner_name} · {p.city}</p>
                  </div>
                  <Link href="/admin/vendors" className="text-xs font-semibold px-3 py-1 rounded bg-amber-50 text-amber-700">
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
