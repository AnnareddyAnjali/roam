import { notFound } from "next/navigation";
import { queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const rows = await queryDb<{
    booking_code: string;
    guest_name: string;
    guest_email: string;
    guest_phone: string;
    check_in_datetime: string;
    check_out_datetime: string;
    booking_type: string;
    discount_amount: number;
    total_price: number;
    payment_status: string;
    hotel_name: string;
    address: string;
    city: string;
    room_type: string;
    created_at: string;
  }>(
    `SELECT b.*, h.name AS hotel_name, h.address, h.city, r.room_type
     FROM bookings b
     JOIN hotels h ON h.id = b.hotel_id
     JOIN rooms r ON r.id = b.room_id
     WHERE b.booking_code = $1 LIMIT 1`,
    [code]
  );
  const b = rows[0];
  if (!b) notFound();

  const total = Number(b.total_price || 0);
  const taxable = Math.round((total / 1.12) * 100) / 100;
  const gst = Math.round((total - taxable) * 100) / 100;

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-accent-600">
              Tax Invoice
            </p>
            <h1 className="text-2xl font-bold text-primary-600 mt-1">
              INV-{b.booking_code}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Issued on {new Date(b.created_at).toLocaleDateString("en-IN")}
            </p>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold text-primary-600">Roam &amp; Rest Hospitality</p>
            <p className="text-xs text-slate-500">hello@roamandrest.in</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 mb-1">Billed To</p>
            <p className="font-semibold text-primary-600">{b.guest_name}</p>
            <p className="text-slate-600">{b.guest_email}</p>
            <p className="text-slate-600">{b.guest_phone}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 mb-1">Property</p>
            <p className="font-semibold text-primary-600">{b.hotel_name}</p>
            <p className="text-slate-600">{b.address}, {b.city}</p>
          </div>
        </div>

        <table className="w-full text-sm border-t border-b border-slate-200">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100">
              <th className="py-3">Description</th>
              <th className="py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="py-3">
                {b.room_type} ({b.booking_type} stay)
                <div className="text-xs text-slate-500">
                  {new Date(b.check_in_datetime).toLocaleString("en-IN")} →{" "}
                  {new Date(b.check_out_datetime).toLocaleString("en-IN")}
                </div>
              </td>
              <td className="py-3 text-right font-medium">₹{taxable.toLocaleString("en-IN")}</td>
            </tr>
            <tr>
              <td className="py-3 text-slate-600">GST (12% included)</td>
              <td className="py-3 text-right font-medium">₹{gst.toLocaleString("en-IN")}</td>
            </tr>
            {Number(b.discount_amount || 0) > 0 && (
              <tr>
                <td className="py-3 text-emerald-700">Coupon Discount Applied</td>
                <td className="py-3 text-right text-emerald-700 font-medium">
                  -₹{Number(b.discount_amount).toLocaleString("en-IN")}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="flex items-center justify-between pt-2">
          <span className="text-sm font-semibold uppercase text-slate-500">
            Payment Status: {b.payment_status}
          </span>
          <div className="text-right">
            <p className="text-xs text-slate-500">Total Paid</p>
            <p className="text-2xl font-bold text-primary-600">
              ₹{total.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
