"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface UserBooking {
  id: number;
  booking_code: string;
  hotel_id: number;
  hotel_name: string;
  city: string;
  room_type: string;
  booking_type: string;
  check_in_datetime: string;
  check_out_datetime: string;
  total_price: number;
  booking_status: string;
}

export default function UserDashboardPage() {
  const [bookings, setBookings] = useState<UserBooking[]>([]);
  const [reviewHotelId, setReviewHotelId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");

  async function loadBookings() {
    const res = await fetch("/api/bookings?scope=mine");
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings || []);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleCancel(id: number) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ booking_status: "cancelled" }),
    });
    if (res.ok) {
      setMsg("Booking cancelled.");
      loadBookings();
    }
  }

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewHotelId) return;
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hotel_id: reviewHotelId, rating, comment }),
    });
    if (res.ok) {
      setMsg("Thank you! Your review has been submitted.");
      setReviewHotelId(null);
      setComment("");
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-600">My Bookings</h1>
          <p className="text-sm text-slate-600">View vouchers, cancel stays, or leave a review.</p>
        </div>
        <div className="flex gap-3 text-sm font-semibold">
          <Link href="/profile" className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-primary-600">
            Profile
          </Link>
          <Link href="/support" className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-primary-600">
            Support
          </Link>
          <Link href="/hotels" className="px-4 py-2 rounded-lg bg-accent-500 text-white">
            Book New Stay
          </Link>
        </div>
      </div>

      {msg && <p className="text-sm font-medium text-emerald-700">{msg}</p>}

      {bookings.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
          <p className="text-slate-600">You don&apos;t have any bookings yet.</p>
          <Link href="/hotels" className="inline-block bg-primary-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold">
            Explore Hotels
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-slate-500">
                  {b.booking_code} · <span className="uppercase font-bold text-primary-600">{b.booking_status}</span>
                </p>
                <h2 className="font-bold text-lg text-primary-600">{b.hotel_name} ({b.city})</h2>
                <p className="text-xs text-slate-600">
                  {b.room_type} · {b.booking_type} · Check-in: {new Date(b.check_in_datetime).toLocaleString("en-IN")}
                </p>
                <p className="text-sm font-bold text-accent-600">₹{Number(b.total_price).toLocaleString("en-IN")}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/voucher/${b.booking_code}`}
                  className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-primary-600 text-white"
                >
                  View Voucher
                </Link>
                {b.booking_status !== "cancelled" && (
                  <button
                    type="button"
                    onClick={() => handleCancel(b.id)}
                    className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-red-50 text-red-600"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setReviewHotelId(b.hotel_id)}
                  className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-100 text-primary-600"
                >
                  Write Review
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {reviewHotelId && (
        <form onSubmit={handleReview} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
          <h3 className="font-bold text-primary-600">Submit Stay Review</h3>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} Stars</option>
            ))}
          </select>
          <textarea
            rows={3}
            placeholder="Share your experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="bg-accent-500 text-white px-4 py-2 rounded-lg text-sm font-semibold">
              Submit Review
            </button>
            <button type="button" onClick={() => setReviewHotelId(null)} className="px-4 py-2 rounded-lg text-sm border">
              Cancel
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
