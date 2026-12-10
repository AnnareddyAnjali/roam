"use client";

import { useEffect, useState } from "react";

interface BookingRow {
  id: number;
  booking_code: string;
  hotel_name: string;
  guest_name: string;
  total_price: number;
  booking_status: string;
  payment_status: string;
}

export default function VendorRefundsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);

  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.bookings || []) as BookingRow[];
        setBookings(list.filter((b) => b.booking_status === "cancelled" || b.payment_status === "refunded"));
      });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Refunds &amp; Cancelled Bookings</h1>
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {bookings.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No refunded or cancelled bookings.</p>
        ) : (
          bookings.map((b) => (
            <div key={b.id} className="p-4 flex justify-between items-center text-sm">
              <div>
                <p className="font-bold text-primary-600">{b.booking_code} — {b.guest_name}</p>
                <p className="text-xs text-slate-500">{b.hotel_name}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-accent-600">₹{Number(b.total_price).toLocaleString("en-IN")}</p>
                <p className="text-xs uppercase font-semibold text-slate-500">{b.payment_status}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
