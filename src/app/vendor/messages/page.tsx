"use client";

import { useEffect, useState } from "react";

interface VendorReq {
  id: number;
  request_type: string;
  title: string;
  vendor_message: string;
  status: "pending" | "accepted" | "rejected";
  admin_reply: string | null;
  created_at: string;
}

export default function VendorMessagesPage() {
  const [requests, setRequests] = useState<VendorReq[]>([]);
  const [title, setTitle] = useState("");
  const [requestType, setRequestType] = useState("general_message");
  const [message, setMessage] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/vendor/requests");
    if (res.ok) {
      const data = await res.json();
      setRequests(data.requests || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/vendor/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        request_type: requestType,
        title,
        vendor_message: message,
      }),
    });
    if (res.ok) {
      setTitle("");
      setMessage("");
      setMsg("Sent to Admin Inbox! You will see Admin's Accept/Reject response here.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Messages &amp; Approvals</h1>
        <p className="text-sm text-slate-600">
          Submit requests or updates to Platform Admin and view Accept/Reject responses in real time.
        </p>
      </div>

      <form onSubmit={handleSend} className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 shadow-sm">
        <h2 className="font-bold text-slate-900">Send Request / Message to Admin</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select
            value={requestType}
            onChange={(e) => setRequestType(e.target.value)}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          >
            <option value="general_message">General Message / Support</option>
            <option value="property_update">Property Change Request</option>
            <option value="room_create">New Room Request</option>
            <option value="room_update">Rate / Inventory Change Request</option>
          </select>
          <input
            type="text"
            placeholder="Request Subject / Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Describe your request or changes..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
        />
        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
          >
            Send to Admin
          </button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
      </form>

      <div className="space-y-3">
        {requests.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">{r.title}</h3>
              <span
                className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                  r.status === "accepted"
                    ? "bg-emerald-100 text-emerald-800"
                    : r.status === "rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {r.status}
              </span>
            </div>
            <p className="text-sm text-slate-600">{r.vendor_message}</p>
            {r.admin_reply && (
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs text-slate-800">
                <strong>Admin Decision &amp; Message:</strong> {r.admin_reply}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
