"use client";

import { useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/components/analytics/GoogleAnalytics";
import { FileText, Download, CheckCircle2, ArrowLeft } from "lucide-react";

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
  const [step, setStep] = useState<"form" | "preview" | "confirmed">("form");
  const [selectedRoomId, setSelectedRoomId] = useState<number>(rooms[0]?.id || 0);
  const [bookingType, setBookingType] = useState<"hourly" | "daily">("hourly");
  const [hours, setHours] = useState<3 | 6 | 12>(6);
  const [paymentMode, setPaymentMode] = useState<"full" | "partial" | "pay_at_hotel">("full");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [gstRequired, setGstRequired] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [confirmedCode, setConfirmedCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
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
  const subtotal = Math.max(1, basePrice - discount);
  const gstAmount = gstRequired ? Math.round(subtotal * 0.12) : 0;
  const totalPayable = subtotal + gstAmount;
  const payNow =
    paymentMode === "partial"
      ? Math.round(totalPayable * 0.25)
      : paymentMode === "pay_at_hotel"
      ? 0
      : totalPayable;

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

  function handlePreview(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    if (!termsAccepted) {
      setErrorMsg("Please accept Terms & Conditions to continue.");
      return;
    }
    trackEvent("begin_checkout", {
      currency: "INR",
      value: totalPayable,
      items: [{ item_id: String(hotelId), item_name: hotelName, price: totalPayable }],
    });
    setStep("preview");
  }

  async function handleConfirmBooking() {
    if (!selectedRoom) return;
    setLoading(true);
    setErrorMsg("");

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
          total_price: totalPayable,
          gst_required: gstRequired,
          company_name: companyName || null,
          gst_number: gstNumber || null,
          payment_mode: paymentMode,
          terms_accepted: termsAccepted,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Booking failed");
      } else {
        trackEvent("purchase", {
          transaction_id: data.booking.booking_code,
          currency: "INR",
          value: totalPayable,
          items: [{ item_id: String(hotelId), item_name: hotelName, price: totalPayable }],
        });
        setConfirmedCode(data.booking.booking_code);
        setStep("confirmed");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (step === "confirmed") {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-200 space-y-4">
        <div className="flex items-center gap-2 text-emerald-700 font-bold text-lg">
          <CheckCircle2 className="w-6 h-6" />
          <span>Booking Confirmed!</span>
        </div>
        <p className="text-sm text-slate-600">
          Reference: <span className="font-mono font-bold text-primary-600">{confirmedCode}</span>
        </p>
        <p className="text-xs text-slate-500">
          A confirmation email with your voucher and GST invoice details has been sent to{" "}
          <strong>{guestEmail}</strong>.
        </p>

        <div className="space-y-2 pt-2">
          <Link
            href={`/voucher/${confirmedCode}`}
            target="_blank"
            className="flex items-center justify-center gap-2 w-full bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700"
          >
            <Download className="w-4 h-4" /> Download Booking Voucher
          </Link>
          <Link
            href={`/invoice/${confirmedCode}`}
            target="_blank"
            className="flex items-center justify-center gap-2 w-full bg-slate-100 text-primary-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-200"
          >
            <FileText className="w-4 h-4" /> Download GST Invoice
          </Link>
        </div>
      </div>
    );
  }

  if (step === "preview") {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
        <button
          type="button"
          onClick={() => setStep("form")}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Edit Details
        </button>

        <h3 className="text-lg font-bold text-primary-600">Booking Preview &amp; Summary</h3>

        <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-xs text-slate-700 border border-slate-100">
          <p className="font-bold text-sm text-primary-600">{hotelName}</p>
          <p><strong>Room:</strong> {selectedRoom?.room_type}</p>
          <p><strong>Stay:</strong> {bookingType === "hourly" ? `${hours} Hours` : "Overnight (24h)"}</p>
          <p><strong>Check-in:</strong> {checkIn ? new Date(checkIn).toLocaleString("en-IN") : "Immediate"}</p>
          <p><strong>Guest:</strong> {guestName} ({guestPhone})</p>
          <p><strong>Payment Mode:</strong> {paymentMode.replaceAll("_", " ").toUpperCase()}</p>
          {gstRequired && (
            <p><strong>GST Details:</strong> {companyName || "Individual"} ({gstNumber || "N/A"})</p>
          )}
        </div>

        <div className="space-y-1.5 text-sm border-t border-slate-100 pt-3">
          <div className="flex justify-between">
            <span className="text-slate-600">Room Tariff</span>
            <span>₹{basePrice.toLocaleString("en-IN")}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Coupon ({appliedCoupon?.code})</span>
              <span>-₹{discount.toLocaleString("en-IN")}</span>
            </div>
          )}
          {gstRequired && (
            <div className="flex justify-between text-slate-600">
              <span>GST (12%)</span>
              <span>₹{gstAmount.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-primary-600 pt-2 border-t border-slate-100">
            <span>Total Booking Value</span>
            <span>₹{totalPayable.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between font-bold text-accent-600">
            <span>Payable Now</span>
            <span>₹{payNow.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

        <button
          type="button"
          disabled={loading}
          onClick={handleConfirmBooking}
          className="w-full bg-accent-500 hover:bg-accent-600 text-white font-bold py-3 rounded-xl transition-colors"
        >
          {loading ? "Processing..." : `Confirm & Pay ₹${payNow.toLocaleString("en-IN")}`}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handlePreview}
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
        <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Option</label>
        <select
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value as "full" | "partial" | "pay_at_hotel")}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="full">Pay Full Online</option>
          <option value="partial">Partial Payment (25% Now)</option>
          <option value="pay_at_hotel">Pay at Hotel</option>
        </select>
      </div>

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

      {/* Coupon */}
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

      {/* GST Toggle */}
      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
        <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
          <span>I need a GST Invoice (12% GST)</span>
          <input
            type="checkbox"
            checked={gstRequired}
            onChange={(e) => setGstRequired(e.target.checked)}
            className="w-4 h-4 accent-accent-500"
          />
        </label>
        {gstRequired && (
          <div className="grid grid-cols-1 gap-2 pt-1">
            <input
              type="text"
              placeholder="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white"
            />
            <input
              type="text"
              placeholder="GSTIN Number"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white uppercase"
            />
          </div>
        )}
      </div>

      {/* Terms & Conditions */}
      <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
        <input
          type="checkbox"
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
          className="mt-0.5"
        />
        <span>
          I accept the{" "}
          <Link href="/terms-and-conditions" target="_blank" className="text-accent-600 underline">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/cancellation-policy" target="_blank" className="text-accent-600 underline">
            Cancellation Policy
          </Link>
          .
        </span>
      </label>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <span className="text-sm text-slate-600">Total Payable</span>
        <span className="text-xl font-bold text-primary-600">
          ₹{totalPayable.toLocaleString("en-IN")}
        </span>
      </div>

      {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

      <button
        type="submit"
        className="w-full bg-accent-500 hover:bg-accent-600 text-white font-semibold py-3 rounded-xl transition-colors"
      >
        Preview Booking &amp; Price →
      </button>
    </form>
  );
}
