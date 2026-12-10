"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface HotelOption {
  id: number;
  name: string;
  city: string;
}

export default function VendorCreateBookingPage() {
  const router = useRouter();
  const [hotels, setHotels] = useState<HotelOption[]>([]);
  const [hotelId, setHotelId] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [bookingType, setBookingType] = useState<"hourly" | "daily">("hourly");
  const [totalPrice, setTotalPrice] = useState("1499");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/hotels")
      .then((r) => r.json())
      .then((d) => {
        setHotels(d.hotels || []);
        if (d.hotels?.[0]) setHotelId(d.hotels[0].id);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const now = new Date();
    const out = new Date(now.getTime() + (bookingType === "hourly" ? 6 : 24) * 3600 * 1000);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hotel_id: hotelId,
        room_id: 1,
        guest_name: guestName,
        guest_email: guestEmail,
        guest_phone: guestPhone,
        check_in_datetime: now.toISOString(),
        check_out_datetime: out.toISOString(),
        booking_type: bookingType,
        total_price: Number(totalPrice),
      }),
    });
    if (res.ok) {
      router.push("/vendor");
    } else {
      const d = await res.json();
      setMsg(d.error || "Could not create booking");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Create Walk-in / Desk Booking</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 max-w-xl">
        <select
          value={hotelId}
          onChange={(e) => setHotelId(Number(e.target.value))}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          {hotels.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name} ({h.city})
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-3">
          <select
            value={bookingType}
            onChange={(e) => setBookingType(e.target.value as "hourly" | "daily")}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="hourly">Hourly Stay</option>
            <option value="daily">Overnight Stay</option>
          </select>
          <input
            type="number"
            placeholder="Total Price (₹)"
            value={totalPrice}
            onChange={(e) => setTotalPrice(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <input
          type="text"
          placeholder="Guest Full Name"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="email"
          placeholder="Guest Email"
          value={guestEmail}
          onChange={(e) => setGuestEmail(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="tel"
          placeholder="Guest Phone"
          value={guestPhone}
          onChange={(e) => setGuestPhone(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />

        <button type="submit" className="bg-accent-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold">
          Create Booking
        </button>
        {msg && <p className="text-sm text-red-600">{msg}</p>}
      </form>
    </div>
  );
}
