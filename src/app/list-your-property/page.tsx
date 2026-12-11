"use client";

import { useState } from "react";
import { trackEvent } from "@/components/analytics/GoogleAnalytics";
import { CheckCircle2, Sparkles, Handshake, ArrowDown } from "lucide-react";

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
          text: "Thank you! Your property registration has been received. A confirmation email has been sent and our onboarding specialist will contact you within 24 hours.",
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
    <main>
      {/* Hero Section (matching old PHP list_your_property.php) */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-slate-900 text-white overflow-hidden py-16 md:py-24 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-500/20 border border-accent-500/30 text-accent-100 text-xs sm:text-sm font-semibold">
              <Sparkles className="w-4 h-4 text-accent-500" />
              Partner with Roam &amp; Rest Hospitality
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Own a Hotel, Homestay or Villa?{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-500 to-amber-300">
                List for Free &amp; Grow Revenue.
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              Monetize unsold daytime hours and maximize overnight occupancy. Join Roam &amp; Rest&apos;s flexible stay network to reach business travelers, transit guests, and staycationers across India.
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="#register"
                className="bg-accent-500 hover:bg-accent-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all inline-flex items-center gap-2"
              >
                List Your Property Now
              </a>
              <a
                href="#how-it-works"
                className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3.5 rounded-xl border border-white/20 transition-all"
              >
                How It Works
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">50+</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-0.5">Cities Active</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-accent-500">100K+</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-0.5">Happy Guests</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">40%</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-0.5">Higher Yield</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-amber-300">₹0</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-0.5">Listing Fee</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-8 rounded-3xl shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase font-bold tracking-wider text-accent-100">Partnership Program</span>
                  <h2 className="text-xl font-bold text-white">Why List with Roam &amp; Rest?</h2>
                </div>
                <Handshake className="w-8 h-8 text-accent-500" />
              </div>

              <div className="space-y-3.5 text-sm">
                {[
                  { title: "Flexible Hourly Micro-Stays", desc: "Sell 3h, 6h, 9h, 12h slots during off-peak check-in gap hours." },
                  { title: "Classic Overnight Stays", desc: "Receive multi-night and daily bookings with flexible meal plans." },
                  { title: "Rapid 24-Hour Onboarding", desc: "Our partner specialist reviews and activates your listing swiftly." },
                  { title: "Automated & Transparent Payouts", desc: "Clear booking statements with fast direct bank settlements." },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-white">{item.title}</h3>
                      <p className="text-xs text-slate-300">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <a
                href="#register"
                className="flex items-center justify-center gap-2 w-full py-3 bg-white text-primary-700 hover:bg-slate-100 font-bold rounded-xl text-sm transition-colors shadow"
              >
                Fill Property Details Below <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 py-14 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-600">3 Simple Steps</span>
          <h2 className="text-3xl font-bold text-primary-600">How Partner Onboarding Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: "01", title: "Submit Property Details", desc: "Fill out the quick registration form below with your property name, city, rooms, and contact info." },
            { step: "02", title: "Admin Verification & Setup", desc: "Our team verifies your property, configures hourly/daily rates, and activates your Vendor Desk account." },
            { step: "03", title: "Start Receiving Bookings", desc: "Manage check-ins, room inventory, and commission statements directly from your Vendor Portal." },
          ].map((item) => (
            <div key={item.step} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
              <span className="text-2xl font-extrabold text-accent-500">{item.step}</span>
              <h3 className="text-lg font-bold text-primary-600">{item.title}</h3>
              <p className="text-sm text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Registration Form */}
      <section id="register" className="max-w-4xl mx-auto px-4 pb-16">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 md:p-10 border border-slate-200 shadow-lg space-y-5"
        >
          <div>
            <h2 className="text-2xl font-bold text-primary-600">Property Partner Registration</h2>
            <p className="text-sm text-slate-600 mt-1">
              Submit your property details below. You will receive an email confirmation immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Property / Hotel Name"
              value={form.property_name}
              onChange={(e) => setForm({ ...form, property_name: e.target.value })}
              required
              className="border border-slate-300 rounded-xl px-4 py-3 text-sm"
            />
            <input
              type="text"
              placeholder="Owner / Manager Name"
              value={form.owner_name}
              onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              required
              className="border border-slate-300 rounded-xl px-4 py-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="Business Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="border border-slate-300 rounded-xl px-4 py-3 text-sm"
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
              className="border border-slate-300 rounded-xl px-4 py-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
              className="border border-slate-300 rounded-xl px-4 py-3 text-sm"
            />
            <select
              value={form.property_type}
              onChange={(e) => setForm({ ...form, property_type: e.target.value })}
              className="border border-slate-300 rounded-xl px-4 py-3 text-sm"
            >
              <option value="Hotel">Hotel</option>
              <option value="Resort">Resort</option>
              <option value="Boutique Stay">Boutique Stay</option>
              <option value="Homestay / Villa">Homestay / Villa</option>
              <option value="Service Apartment">Service Apartment</option>
            </select>
            <input
              type="number"
              placeholder="Total Rooms"
              value={form.total_rooms}
              onChange={(e) => setForm({ ...form, total_rooms: Number(e.target.value) })}
              min={1}
              className="border border-slate-300 rounded-xl px-4 py-3 text-sm"
            />
          </div>

          <input
            type="text"
            placeholder="Full Property Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm"
          />

          <textarea
            rows={3}
            placeholder="Additional details, amenities, or hourly tariff preferences (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm"
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-accent-500 hover:bg-accent-600 text-white font-bold px-8 py-3.5 rounded-xl transition-colors shadow"
          >
            {loading ? "Submitting..." : "Submit Property Registration"}
          </button>

          {msg && (
            <p className={`text-sm font-medium ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>
              {msg.text}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
