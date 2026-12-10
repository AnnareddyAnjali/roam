"use client";

import { useState } from "react";
import { trackEvent } from "@/components/analytics/GoogleAnalytics";

interface RoomOption {
  id: number;
  room_type: string;
  hourly_rate: number;
  daily_rate: number;
  rate_3h: number | null;
  rate_6h: number | null;
  rate_12h: number | null;
}

export function BookingForm({
  hotelId,
  hotelName,
  rooms,
}: {
  hotelId: number;
  hotelName: string;
  rooms: RoomOption[];
}) {
  const [selectedRoomId, setSelectedRoomId] = useState<number>(rooms[0]?.id || 0);
  const [bookingType, setBookingType] = useState<"hourly" | "daily">("hourly");
  const [hours, setHours] = useState<3 | 6 | 12>(6);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string; code?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];
  const basePrice =
    bookingType === "hourly"
      ? Number(
          hours === 3
            ? selectedRoom?.rate_3h || selectedRoom?.hourly_rate || 999
            : hours === 12
            ? selectedRoom?.rate_12h || 2499
            : selectedRoom?.rate_6h || selectedRoom?.hourly_rate || 1499
        )
      : Number(selectedRoom?.daily_rate || 3499);

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const finalPrice = Math.max(1, basePrice - discount);

  async function handleApplyCoupon() {
    if (!couponInput.trim()) return;
    setCouponMsg("Checking...");
    const res = await fetch(`/api/coupons?code=${encodeURIComponent(couponInput.trim())}`);
    const data = await res.json();
    if (!res.ok || !data.coupon) {
      setCouponMsg(data.error || "Invalid coupon");
      setAppliedCoupon(null);
      return;
    }
    const c = data.coupon;
    if (basePrice < Number(c.min_booking_amount || 0)) {
      setCouponMsg(`Minimum booking ₹${c.min_booking_amount} required`);
      return;
    }
    const disc =
      c.discount_type === "percent"
        ? Math.round((basePrice * Number(c.discount_value)) / 100)
        : Number(c.discount_value);
    setAppliedCoupon({ code: c.code, discount: disc });
    setCouponMsg(`Applied ${c.code}: -₹${disc}`);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRoom) return;
    setLoading(true);
    setStatus(null);

    trackEvent("begin_checkout", {
      currency: "INR",
      value: finalPrice,
      items: [{ item_id: String(hotelId), item_name: hotelName, price: finalPrice }],
    });

    const checkInDate = checkIn ? new Date(checkIn) : new Date();
    const checkOutDate = new Date(
      checkInDate.getTime() + (bookingType === "hourly" ? hours : 24) * 3600 * 1000
    );

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotel_id: hotelId,
          room_id: selectedRoom.id,
          guest_name: guestName,
          guest_email: guestEmail,
          guest_phone: guestPhone,
          check_in_datetime: checkInDate.toISOString(),
          check_out_datetime: checkOutDate.toISOString(),
          booking_type: bookingType,
          coupon_code: appliedCoupon?.code || null,
          discount_amount: discount,
          total_price: finalPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "Booking failed" });
      } else {
        trackEvent("purchase", {
          transaction_id: data.booking.booking_code,
          currency: "INR",
          value: finalPrice,
          items: [{ item_id: String(hotelId), item_name: hotelName, price: finalPrice }],
        });
        setStatus({
          type: "ok",
          text: `Booking confirmed! Reference: ${data.booking.booking_code}`,
          code: data.booking.booking_code,
        });
        setGuestName("");
        setGuestEmail("");
        setGuestPhone("");
      }
    } catch {
      setStatus({ type: "err", text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4"
    >
      <h3 className="text-lg font-bold text-primary-600">Reserve Your Stay</h3>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setBookingType("hourly")}
          className={`py-2 rounded-lg text-sm font-semibold border ${
            bookingType === "hourly"
              ? "bg-primary-600 text-white border-primary-600"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          Hourly Stay
        </button>
        <button
          type="button"
          onClick={() => setBookingType("daily")}
          className={`py-2 rounded-lg text-sm font-semibold border ${
            bookingType === "daily"
              ? "bg-primary-600 text-white border-primary-600"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          Overnight (24h)
        </button>
      </div>

      {bookingType === "hourly" && (
        <div className="grid grid-cols-3 gap-2">
          {([3, 6, 12] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHours(h)}
              className={`py-1.5 rounded-lg text-xs font-semibold border ${
                hours === h
                  ? "bg-accent-500 text-white border-accent-500"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              {h} Hours
            </button>
          ))}
        </div>
      )}

      {rooms.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Room Type</label>
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.room_type}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Check-in Date &amp; Time
        </label>
        <input
          type="datetime-local"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
      </div>

      <input
        type="text"
        placeholder="Full Name"
        value={guestName}
        onChange={(e) => setGuestName(e.target.value)}
        required
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
      />
      <input
        type="email"
        placeholder="Email Address"
        value={guestEmail}
        onChange={(e) => setGuestEmail(e.target.value)}
        required
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
      />
      <input
        type="tel"
        placeholder="Phone Number"
        value={guestPhone}
        onChange={(e) => setGuestPhone(e.target.value)}
        required
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
      />

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Coupon code (e.g. ROAM20)"
          value={couponInput}
          onChange={(e) => setCouponInput(e.target.value)}
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-xs uppercase"
        />
        <button
          type="button"
          onClick={handleApplyCoupon}
          className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-primary-600"
        >
          Apply
        </button>
      </div>
      {couponMsg && <p className="text-xs text-emerald-700 font-medium">{couponMsg}</p>}

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <span className="text-sm text-slate-600">Total Payable</span>
        <span className="text-xl font-bold text-primary-600">
          ₹{finalPrice.toLocaleString("en-IN")}
        </span>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-accent-500 hover:bg-accent-600 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-60"
      >
        {loading ? "Confirming..." : "Confirm Instant Booking"}
      </button>

      {status && (
        <div className="space-y-1">
          <p className={`text-sm font-medium ${status.type === "ok" ? "text-emerald-700" : "text-red-600"}`}>
            {status.text}
          </p>
          {status.code && (
            <a
              href={`/voucher/${status.code}`}
              className="inline-block text-xs font-semibold text-accent-600 hover:underline"
            >
              View Booking Voucher →
            </a>
          )}
        </div>
      )}
    </form>
  );
}
