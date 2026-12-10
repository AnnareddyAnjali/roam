"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface VendorStats {
  totalProperties: number;
  totalBookings: number;
  upcomingCheckins: number;
  grossRevenue: number;
  commission: number;
  netEarnings: number;
  avgRating: string;
}

interface BookingRow {
  id: number;
  booking_code: string;
  hotel_name: string;
  room_type: string;
  guest_name: string;
  guest_phone: string;
  booking_type: string;
  check_in_datetime: string;
  total_price: number;
  booking_status: string;
  payment_status: string;
}

export default function VendorDashboardPage() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/vendor/overview");
    if (res.ok) {
      const data = await res.json();
      setStats(data.stats);
      setBookings(data.bookings || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: number, booking_status: string, payment_status?: string) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ booking_status, ...(payment_status ? { payment_status } : {}) }),
    });
    if (res.ok) {
      setMsg(`Booking #${id} updated to ${booking_status}`);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vendor Operations Dashboard</h1>
          <p className="text-sm text-slate-600">
            Real-time overview of your assigned properties, check-ins, and net earnings.
          </p>
        </div>
        <Link
          href="/vendor/bookings/create"
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
        >
          + Walk-in Booking
        </Link>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Assigned Properties</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalProperties}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Upcoming Check-ins</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.upcomingCheckins}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Net Earnings</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              ₹{Math.round(stats.netEarnings).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Avg Property Rating</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">★ {stats.avgRating}</p>
          </div>
        </div>
      )}

      {msg && <p className="text-sm font-medium text-emerald-700">{msg}</p>}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Assigned Bookings</h2>
          <span className="text-xs text-slate-500">{bookings.length} total</span>
        </div>

        <div className="divide-y divide-slate-100">
          {bookings.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No bookings for your assigned properties yet.
            </p>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    {b.booking_code} ·{" "}
                    <span className="uppercase font-bold text-emerald-700">{b.booking_status}</span> ·{" "}
                    {b.payment_status}
                  </p>
                  <p className="font-bold text-slate-900">
                    {b.guest_name} ({b.guest_phone}) — {b.hotel_name}
                  </p>
                  <p className="text-xs text-slate-600">
                    {b.room_type} ({b.booking_type}) · ₹{Number(b.total_price).toLocaleString("en-IN")} · Check-in:{" "}
                    {new Date(b.check_in_datetime).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateStatus(b.id, "checked_in")}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  >
                    Check In
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(b.id, "checked_out")}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200"
                  >
                    Check Out
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(b.id, "cancelled", "refunded")}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                  >
                    Cancel &amp; Refund
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
