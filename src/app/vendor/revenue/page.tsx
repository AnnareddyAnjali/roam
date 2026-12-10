"use client";

import { useEffect, useState } from "react";

interface Stats {
  grossRevenue: number;
  commission: number;
  netEarnings: number;
  totalBookings: number;
}

interface BookingRow {
  id: number;
  booking_code: string;
  hotel_name: string;
  total_price: number;
  commission_amount: number;
  payment_status: string;
  created_at: string;
}

export default function VendorRevenuePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);

  useEffect(() => {
    fetch("/api/vendor/overview")
      .then((r) => r.json())
      .then((d) => {
        setStats(d.stats);
        setBookings(d.bookings || []);
      });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Revenue &amp; Commission Statements</h1>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500">Gross Bookings</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              ₹{Math.round(stats.grossRevenue).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500">Platform Commission</p>
            <p className="text-2xl font-bold text-rose-600 mt-1">
              -₹{Math.round(stats.commission).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500">Net Vendor Payout</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              ₹{Math.round(stats.netEarnings).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100">
        {bookings.map((b) => {
          const gross = Number(b.total_price || 0);
          const comm = Number(b.commission_amount || gross * 0.15);
          const net = gross - comm;
          return (
            <div key={b.id} className="p-4 flex items-center justify-between text-sm">
              <div>
                <p className="font-bold text-slate-900">{b.booking_code} — {b.hotel_name}</p>
                <p className="text-xs text-slate-500 uppercase">{b.payment_status}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-700">Net: ₹{Math.round(net).toLocaleString("en-IN")}</p>
                <p className="text-xs text-slate-500">Gross: ₹{gross.toLocaleString("en-IN")}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
