"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function VendorLoginPage() {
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
    if (!["hotel_admin", "receptionist", "desk", "admin"].includes(data.user.role)) {
      setError("This portal is for hotel vendors and front-desk staff.");
      setLoading(false);
      return;
    }
    router.push("/vendor");
    router.refresh();
  }

  return (
    <main className="min-h-[75vh] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-2xl p-8 shadow-sm border border-slate-200 space-y-5"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
            Hotel Partner &amp; Reception
          </span>
          <h1 className="text-2xl font-bold text-primary-600 mt-1">Vendor Desk Sign In</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage check-ins, walk-in bookings, refunds, and guest tickets.
          </p>
        </div>

        <input
          type="email"
          placeholder="Vendor Email (e.g. vendor@roamrest.com)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 rounded-xl"
        >
          {loading ? "Signing in..." : "Enter Vendor Desk"}
        </button>
      </form>
    </main>
  );
}
