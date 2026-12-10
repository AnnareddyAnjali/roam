"use client";

import { useEffect, useState } from "react";

interface Ticket {
  id: number;
  subject: string;
  message: string;
  status: string;
  reply: string | null;
  full_name?: string;
}

interface ContactMsg {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
}

export default function AdminSupportPage() {
  const [tab, setTab] = useState<"tickets" | "messages">("tickets");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  async function load() {
    const [tRes, mRes] = await Promise.all([
      fetch("/api/support?all=true"),
      fetch("/api/enquiries"),
    ]);
    if (tRes.ok) setTickets((await tRes.json()).tickets || []);
    if (mRes.ok) setMessages((await mRes.json()).enquiries || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function replyTicket(id: number) {
    await fetch("/api/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, reply: replyText[`t_${id}`] || "", status: "resolved" }),
    });
    load();
  }

  async function replyMessage(id: number) {
    await fetch("/api/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, admin_reply: replyText[`m_${id}`] || "", status: "replied" }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-primary-600">Support Tickets &amp; Contact Messages</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("tickets")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              tab === "tickets" ? "bg-primary-600 text-white" : "bg-white border border-slate-200"
            }`}
          >
            Support Tickets ({tickets.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("messages")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              tab === "messages" ? "bg-primary-600 text-white" : "bg-white border border-slate-200"
            }`}
          >
            Contact Messages ({messages.length})
          </button>
        </div>
      </div>

      {tab === "tickets" ? (
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <p className="font-bold text-primary-600">{t.subject}</p>
                <span className="text-xs uppercase font-bold px-2.5 py-0.5 rounded bg-slate-100">{t.status}</span>
              </div>
              <p className="text-sm text-slate-600">{t.message}</p>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Write agent response..."
                  value={replyText[`t_${t.id}`] ?? t.reply ?? ""}
                  onChange={(e) => setReplyText({ ...replyText, [`t_${t.id}`]: e.target.value })}
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => replyTicket(t.id)}
                  className="bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
                >
                  Reply &amp; Resolve
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <p className="font-bold text-primary-600">{m.name} ({m.email}) — {m.subject}</p>
                <span className="text-xs uppercase font-bold px-2.5 py-0.5 rounded bg-slate-100">{m.status}</span>
              </div>
              <p className="text-sm text-slate-600">{m.message}</p>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Write reply..."
                  value={replyText[`m_${m.id}`] ?? m.admin_reply ?? ""}
                  onChange={(e) => setReplyText({ ...replyText, [`m_${m.id}`]: e.target.value })}
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => replyMessage(m.id)}
                  className="bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
                >
                  Save Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
