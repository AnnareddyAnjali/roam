"use client";

import { useEffect, useState } from "react";

interface VendorRequest {
  id: number;
  vendor_name: string;
  vendor_email: string;
  hotel_name: string | null;
  request_type: string;
  title: string;
  payload: Record<string, unknown>;
  vendor_message: string;
  status: "pending" | "accepted" | "rejected";
  admin_reply: string | null;
  created_at: string;
}

export default function AdminVendorRequestsPage() {
  const [requests, setRequests] = useState<VendorRequest[]>([]);
  const [replies, setReplies] = useState<Record<number, string>>({});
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

  async function handleAction(id: number, status: "accepted" | "rejected") {
    const res = await fetch("/api/vendor/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status,
        admin_reply: replies[id] || (status === "accepted" ? "Approved and applied." : "Declined."),
      }),
    });
    if (res.ok) {
      setMsg(`Request #${id} ${status}!`);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-600">
            Vendor Requests &amp; Approval Inbox
          </h1>
          <p className="text-sm text-slate-600">
            Review every property/room update or message submitted by Vendors, and Accept or Reject with a reply.
          </p>
        </div>
        {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
      </div>

      <div className="space-y-4">
        {requests.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-sm text-slate-500">
            No vendor requests or messages yet.
          </div>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase text-accent-600">
                    {r.request_type.replaceAll("_", " ")}
                  </span>
                  <h2 className="text-lg font-bold text-primary-600">{r.title}</h2>
                  <p className="text-xs text-slate-500">
                    From: <strong>{r.vendor_name}</strong> ({r.vendor_email})
                    {r.hotel_name ? ` · Hotel: ${r.hotel_name}` : ""}
                  </p>
                </div>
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

              {r.vendor_message && (
                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {r.vendor_message}
                </p>
              )}

              {r.payload && Object.keys(r.payload).length > 0 && (
                <pre className="text-xs bg-slate-900 text-slate-100 p-3 rounded-xl overflow-x-auto">
                  {JSON.stringify(r.payload, null, 2)}
                </pre>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Write message / reason to Vendor..."
                  value={replies[r.id] ?? r.admin_reply ?? ""}
                  onChange={(e) => setReplies({ ...replies, [r.id]: e.target.value })}
                  className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
                />
                {r.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAction(r.id, "accepted")}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      Accept &amp; Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(r.id, "rejected")}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
