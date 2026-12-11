"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { CheckCircle2 } from "lucide-react";

export default function UserRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Registration failed");
      setLoading(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-[85vh] bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Hospitality Showcase */}
        <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[560px] bg-primary-600 text-white p-8 flex flex-col justify-between">
          <OptimizedImage
            src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80"
            alt="Beachfront boutique hotel stay"
            fill
            priority
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-700/95 via-primary-600/50 to-primary-700/60" />

          <div className="relative z-10">
            <span className="text-xs font-bold uppercase tracking-widest text-accent-100">
              Join 100K+ Travellers
            </span>
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="text-3xl font-extrabold leading-tight">
              Unlock Member Deals &amp; Flexible Stays
            </h2>
            <ul className="space-y-2 text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Instant Booking Vouchers &amp; GST Invoices
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Pay Full, Partial, or at Hotel
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Exclusive Promo Codes (like ROAM20)
              </li>
            </ul>
          </div>
        </div>

        {/* Right Register Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-4"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
              Free Traveller Account
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-primary-600 mt-1">
              Create Your Account
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Book hourly &amp; overnight stays across India in seconds.
            </p>
          </div>

          <input
            type="text"
            placeholder="Full Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          />

          {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent-500 hover:bg-accent-600 text-white font-bold py-3 rounded-xl shadow transition-colors"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="text-xs text-center text-slate-500 pt-1">
            Already registered?{" "}
            <Link href="/login" className="text-accent-600 font-bold hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
