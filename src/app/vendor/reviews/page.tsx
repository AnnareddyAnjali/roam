"use client";

import { useEffect, useState } from "react";

interface ReviewRow {
  id: number;
  hotel_name: string;
  author_name: string;
  rating: number;
  comment: string;
  admin_reply: string | null;
}

export default function VendorReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [replyText, setReplyText] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/vendor/overview");
    if (res.ok) {
      const data = await res.json();
      setReviews(data.reviews || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function sendReply(reviewId: number) {
    const res = await fetch("/api/vendor/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "review_reply",
        review_id: reviewId,
        reply: replyText[reviewId] || "",
      }),
    });
    if (res.ok) {
      setMsg("Reply saved!");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Guest Reviews</h1>
        {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="bg-white rounded-2xl p-6 border border-slate-200 text-sm text-slate-500">
            No reviews yet for your assigned properties.
          </p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900">
                  {r.author_name} — <span className="text-emerald-700">{r.hotel_name}</span>
                </p>
                <span className="text-xs font-bold text-amber-600">★ {r.rating}/5</span>
              </div>
              <p className="text-sm text-slate-600">{r.comment}</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a partner response..."
                  value={replyText[r.id] ?? r.admin_reply ?? ""}
                  onChange={(e) => setReplyText({ ...replyText, [r.id]: e.target.value })}
                  className="flex-1 border border-slate-300 rounded-xl px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => sendReply(r.id)}
                  className="bg-emerald-600 text-white px-4 py-1.5 rounded-xl text-xs font-semibold"
                >
                  Respond
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
