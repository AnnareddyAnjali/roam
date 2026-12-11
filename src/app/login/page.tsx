"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { Star, ShieldCheck, Clock } from "lucide-react";

export default function UserLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Invalid credentials");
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
        <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[540px] bg-primary-600 text-white p-8 flex flex-col justify-between">
          <OptimizedImage
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80"
            alt="Luxury resort pool stay on Roam & Rest"
            fill
            priority
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-700/95 via-primary-600/50 to-primary-700/60" />

          <div className="relative z-10 flex items-center gap-2 bg-white/15 backdrop-blur px-3 py-1.5 rounded-full w-fit text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            4.8★ Rated Across 50+ Indian Cities
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="text-3xl font-extrabold leading-tight">
              From roam to room, stress-free.
            </h2>
            <p className="text-sm text-slate-200">
              Sign in to access your instant vouchers, GST invoices, flexible hourly stays, and 24/7 travel support.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-100">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-accent-500" /> 3h / 6h / 12h &amp; Overnight
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Verified Stays
              </span>
            </div>
          </div>
        </div>

        {/* Right Sign In Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-5"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
              Welcome Back Traveller
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-primary-600 mt-1">
              Sign In to Roam &amp; Rest
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your bookings, vouchers, and profile.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-accent-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-accent-500 focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent-500 hover:bg-accent-600 text-white font-bold py-3 rounded-xl shadow transition-colors"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="text-xs text-center text-slate-500 pt-2">
            New to Roam &amp; Rest?{" "}
            <Link href="/register" className="text-accent-600 font-bold hover:underline">
              Create an Account
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
