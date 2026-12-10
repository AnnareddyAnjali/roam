"use client";

import { useEffect, useState } from "react";

interface Review {
  id: number;
  hotel_name: string;
  author_name: string;
  rating: number;
  comment: string;
  admin_reply: string | null;
  is_approved: boolean;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [replyText, setReplyText] = useState<Record<number, string>>({});

  async function load() {
    const res = await fetch("/api/reviews");
    if (res.ok) {
      const data = await res.json();
      setReviews(data.reviews || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUpdate(id: number, is_approved?: boolean) {
    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        admin_reply: replyText[id],
        ...(is_approved !== undefined ? { is_approved } : {}),
      }),
    });
    load();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/reviews?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Guest Reviews &amp; Moderation</h1>
      <div className="space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <p className="font-bold text-primary-600">
                {r.author_name} on {r.hotel_name}
              </p>
              <div className="flex items-center gap-3">
                <span className="font-bold text-amber-600">★ {r.rating}/5</span>
                <button
                  type="button"
                  onClick={() => handleUpdate(r.id, !r.is_approved)}
                  className={`text-xs px-2.5 py-1 rounded font-semibold ${
                    r.is_approved ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {r.is_approved ? "Published" : "Hidden"}
                </button>
                <button type="button" onClick={() => handleDelete(r.id)} className="text-xs text-red-600 font-semibold">
                  Delete
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-600">{r.comment}</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Admin response..."
                value={replyText[r.id] ?? r.admin_reply ?? ""}
                onChange={(e) => setReplyText({ ...replyText, [r.id]: e.target.value })}
                className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => handleUpdate(r.id)}
                className="bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
              >
                Save Reply
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
