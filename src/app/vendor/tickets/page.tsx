"use client";

import { useEffect, useState } from "react";

interface Ticket {
  id: number;
  subject: string;
  message: string;
  booking_code: string | null;
  status: string;
  reply: string | null;
  full_name?: string;
}

export default function VendorTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [replyText, setReplyText] = useState<Record<number, string>>({});

  async function load() {
    const res = await fetch("/api/support?all=true");
    if (res.ok) {
      const data = await res.json();
      setTickets(data.tickets || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function sendReply(id: number) {
    await fetch("/api/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, reply: replyText[id] || "", status: "resolved" }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Guest Support Tickets</h1>
      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-primary-600">{t.subject}</h2>
              <span className="text-xs uppercase font-semibold px-2.5 py-0.5 rounded bg-slate-100">{t.status}</span>
            </div>
            <p className="text-sm text-slate-600">{t.message}</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Write reply..."
                value={replyText[t.id] ?? t.reply ?? ""}
                onChange={(e) => setReplyText({ ...replyText, [t.id]: e.target.value })}
                className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => sendReply(t.id)}
                className="bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
              >
                Reply &amp; Resolve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
