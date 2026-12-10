"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <main className="min-h-[75vh] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-2xl p-8 shadow-sm border border-slate-200 space-y-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-primary-600">Create Your Account</h1>
          <p className="text-sm text-slate-500 mt-1">
            Book hourly &amp; overnight stays across India.
          </p>
        </div>

        <input
          type="text"
          placeholder="Full Name"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          required
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
        <input
          type="email"
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent-500 hover:bg-accent-600 text-white font-semibold py-2.5 rounded-xl"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-xs text-center text-slate-500">
          Already registered?{" "}
          <Link href="/login" className="text-accent-600 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
