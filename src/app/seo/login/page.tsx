"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe2, Lock } from "lucide-react";

export default function SeoLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else if (!["admin", "seo_editor"].includes(data.user.role)) {
        setError("Access restricted to SEO & Admin team members.");
      } else {
        router.push("/seo");
        router.refresh();
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4 bg-gradient-to-br from-indigo-50 via-white to-slate-50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-indigo-100 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
            <Globe2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Roam &amp; Rest
            </span>
            <h1 className="text-2xl font-bold text-slate-900">SEO &amp; Content Portal</h1>
          </div>
        </div>
        <p className="text-sm text-slate-500">
          Sign in to manage meta tags, H1–H3 headings, destination &amp; property SEO, 301 redirects, and blog publishing.
        </p>

        <div className="space-y-3">
          <input
            type="email"
            placeholder="Email (seo@roamrest.com or admin@roamrest.com)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <Lock className="w-4 h-4" />
          {loading ? "Signing in..." : "Enter SEO Portal"}
        </button>
      </form>
    </main>
  );
}
