"use client";

import { useState } from "react";
import { trackEvent } from "@/components/analytics/GoogleAnalytics";

export function EnquiryForm({ sourcePage = "/contact-us" }: { sourcePage?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject,
          message,
          source_page: sourcePage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "Could not submit enquiry" });
      } else {
        trackEvent("generate_lead", {
          event_category: "enquiry",
          event_label: subject || "Contact Us",
        });
        setStatus({ type: "ok", text: "Thank you! Our team will reach out shortly." });
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setStatus({ type: "err", text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="tel"
          placeholder="Phone (optional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
      </div>
      <textarea
        rows={4}
        placeholder="How can we help you?"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
        className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
      >
        {loading ? "Sending..." : "Send Enquiry"}
      </button>
      {status && (
        <p
          className={`text-sm font-medium ${
            status.type === "ok" ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {status.text}
        </p>
      )}
    </form>
  );
}
