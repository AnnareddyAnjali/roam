"use client";

import { useEffect, useState } from "react";

interface Ticket {
  id: number;
  booking_code: string | null;
  subject: string;
  message: string;
  status: string;
  reply: string | null;
  created_at: string;
}

export default function UserSupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [subject, setSubject] = useState("");
  const [bookingCode, setBookingCode] = useState("");
  const [message, setMessage] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/support");
    if (res.ok) {
      const data = await res.json();
      setTickets(data.tickets || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, booking_code: bookingCode, message }),
    });
    if (res.ok) {
      setSubject("");
      setBookingCode("");
      setMessage("");
      setMsg("Support ticket submitted!");
      load();
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Customer Support Tickets</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Booking Code (optional)"
            value={bookingCode}
            onChange={(e) => setBookingCode(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Describe your issue..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="bg-accent-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
          Raise Ticket
        </button>
        {msg && <p className="text-sm font-medium text-emerald-700">{msg}</p>}
      </form>

      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="bg-white rounded-xl p-5 border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-primary-600">{t.subject}</h2>
              <span className="text-xs uppercase font-semibold px-2.5 py-0.5 rounded bg-slate-100">{t.status}</span>
            </div>
            <p className="text-sm text-slate-600">{t.message}</p>
            {t.reply && (
              <div className="bg-primary-50 p-3 rounded-lg text-xs text-primary-600">
                <strong>Support Reply:</strong> {t.reply}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
