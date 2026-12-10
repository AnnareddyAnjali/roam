"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BookingRow {
  id: number;
  booking_code: string;
  hotel_name: string;
  city: string;
  room_type: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  booking_type: string;
  total_price: number;
  payment_status: string;
  booking_status: string;
  created_at: string;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [filter, setFilter] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/bookings");
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateBooking(id: number, booking_status: string, payment_status?: string, refund_amount?: number) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        booking_status,
        ...(payment_status ? { payment_status } : {}),
        ...(refund_amount !== undefined ? { refund_amount } : {}),
      }),
    });
    if (res.ok) {
      setMsg(`Updated booking #${id}`);
      load();
    }
  }

  function exportCsv() {
    const headers = ["Code", "Hotel", "Guest", "Phone", "Type", "Amount", "Payment", "Status"];
    const rows = bookings.map((b) => [
      b.booking_code,
      b.hotel_name,
      b.guest_name,
      b.guest_phone,
      b.booking_type,
      b.total_price,
      b.payment_status,
      b.booking_status,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "roam-rest-bookings.csv";
    a.click();
  }

  const visible = bookings.filter(
    (b) =>
      !filter ||
      b.booking_code.toLowerCase().includes(filter.toLowerCase()) ||
      b.guest_name.toLowerCase().includes(filter.toLowerCase()) ||
      b.hotel_name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-primary-600">Bookings, Payments &amp; Refunds</h1>
        <button
          type="button"
          onClick={exportCsv}
          className="bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
        >
          Export CSV
        </button>
      </div>

      <div className="flex items-center gap-4">
        <input
          type="text"
          placeholder="Search by booking code, guest, or hotel..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm"
        />
        {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {visible.map((b) => (
          <div key={b.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm">
            <div>
              <p className="text-xs font-mono text-slate-500">
                {b.booking_code} · <span className="font-bold text-primary-600 uppercase">{b.booking_status}</span> · {b.payment_status}
              </p>
              <p className="font-bold text-primary-600">{b.guest_name} — {b.hotel_name} ({b.city})</p>
              <p className="text-xs text-slate-500">
                {b.room_type} · ₹{Number(b.total_price).toLocaleString("en-IN")} · {b.guest_email}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/voucher/${b.booking_code}`} className="text-xs font-semibold px-3 py-1.5 rounded bg-slate-100">
                Voucher
              </Link>
              <Link href={`/invoice/${b.booking_code}`} className="text-xs font-semibold px-3 py-1.5 rounded bg-slate-100">
                Invoice
              </Link>
              <button
                type="button"
                onClick={() => updateBooking(b.id, "confirmed", "completed")}
                className="text-xs font-semibold px-3 py-1.5 rounded bg-emerald-50 text-emerald-700"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => updateBooking(b.id, "cancelled", "refunded", Number(b.total_price))}
                className="text-xs font-semibold px-3 py-1.5 rounded bg-red-50 text-red-600"
              >
                Process Refund
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
