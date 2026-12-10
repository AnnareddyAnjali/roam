"use client";

import { useState } from "react";
import { trackEvent } from "@/components/analytics/GoogleAnalytics";

export default function ListYourPropertyPage() {
  const [form, setForm] = useState({
    property_name: "",
    owner_name: "",
    email: "",
    phone: "",
    city: "",
    property_type: "Hotel",
    total_rooms: 10,
    address: "",
    notes: "",
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/partners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, total_rooms: Number(form.total_rooms) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ ok: false, text: data.error || "Submission failed" });
      } else {
        trackEvent("generate_lead", {
          event_category: "partner_registration",
          event_label: form.city,
        });
        setMsg({
          ok: true,
          text: "Thank you! Your property registration has been received. Our onboarding team will contact you shortly.",
        });
        setForm({
          property_name: "",
          owner_name: "",
          email: "",
          phone: "",
          city: "",
          property_type: "Hotel",
          total_rooms: 10,
          address: "",
          notes: "",
        });
      }
    } catch {
      setMsg({ ok: false, text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
          Partner With Roam &amp; Rest
        </span>
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">
          List Your Property &amp; Boost Room Occupancy
        </h1>
        <p className="text-slate-600">
          Monetize unsold daytime and overnight inventory with 3h, 6h, 12h, and 24h bookings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Property / Hotel Name"
            value={form.property_name}
            onChange={(e) => setForm({ ...form, property_name: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Owner / Manager Name"
            value={form.owner_name}
            onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="email"
            placeholder="Business Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <select
            value={form.property_type}
            onChange={(e) => setForm({ ...form, property_type: e.target.value })}
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          >
            <option value="Hotel">Hotel</option>
            <option value="Resort">Resort</option>
            <option value="Boutique Stay">Boutique Stay</option>
            <option value="Service Apartment">Service Apartment</option>
          </select>
          <input
            type="number"
            placeholder="Total Rooms"
            value={form.total_rooms}
            onChange={(e) => setForm({ ...form, total_rooms: Number(e.target.value) })}
            min={1}
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
        </div>

        <input
          type="text"
          placeholder="Property Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />

        <textarea
          rows={3}
          placeholder="Additional details (optional)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          {loading ? "Submitting..." : "Submit Property Registration"}
        </button>

        {msg && (
          <p className={`text-sm font-medium ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>
            {msg.text}
          </p>
        )}
      </form>
    </main>
  );
}
