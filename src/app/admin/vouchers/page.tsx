import Link from "next/link";
import { queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminVouchersPage() {
  const bookings = await queryDb<{
    id: number;
    booking_code: string;
    guest_name: string;
    hotel_name: string;
    total_price: number;
    booking_status: string;
    created_at: string;
  }>(
    `SELECT b.id, b.booking_code, b.guest_name, h.name AS hotel_name, b.total_price, b.booking_status, b.created_at
     FROM bookings b JOIN hotels h ON h.id = b.hotel_id
     ORDER BY b.created_at DESC LIMIT 100`
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Booking Vouchers &amp; GST Invoices</h1>
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {bookings.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No vouchers generated yet.</p>
        ) : (
          bookings.map((b) => (
            <div key={b.id} className="p-4 flex items-center justify-between text-sm">
              <div>
                <p className="font-bold text-primary-600">{b.booking_code} — {b.guest_name}</p>
                <p className="text-xs text-slate-500">{b.hotel_name} · ₹{Number(b.total_price).toLocaleString("en-IN")}</p>
              </div>
              <div className="flex gap-2">
                <Link href={`/voucher/${b.booking_code}`} target="_blank" className="px-3 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-semibold">
                  Customer Voucher
                </Link>
                <Link href={`/invoice/${b.booking_code}`} target="_blank" className="px-3 py-1.5 rounded-lg bg-slate-100 text-primary-600 text-xs font-semibold">
                  GST Invoice
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
