import { notFound } from "next/navigation";
import { queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function BookingVoucherPage({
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
    total_price: number;
    booking_status: string;
    hotel_name: string;
    address: string;
    city: string;
    room_type: string;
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

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold uppercase text-accent-600">Roam &amp; Rest Booking Voucher</p>
            <h1 className="text-2xl font-bold text-primary-600 mt-1">{b.booking_code}</h1>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-100 text-emerald-800">
            {b.booking_status}
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-bold text-primary-600">{b.hotel_name}</h2>
          <p className="text-sm text-slate-600">{b.address}, {b.city}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm border-y border-slate-100 py-4">
          <div>
            <p className="text-xs text-slate-500">Guest</p>
            <p className="font-semibold">{b.guest_name}</p>
            <p className="text-xs text-slate-500">{b.guest_phone}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Room &amp; Type</p>
            <p className="font-semibold">{b.room_type}</p>
            <p className="text-xs uppercase text-slate-500">{b.booking_type} Stay</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Check-in</p>
            <p className="font-semibold">{new Date(b.check_in_datetime).toLocaleString("en-IN")}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Check-out</p>
            <p className="font-semibold">{new Date(b.check_out_datetime).toLocaleString("en-IN")}</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Total Paid</span>
          <span className="text-2xl font-bold text-primary-600">₹{Number(b.total_price).toLocaleString("en-IN")}</span>
        </div>
      </div>
    </main>
  );
}
