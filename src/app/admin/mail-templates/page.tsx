"use client";

import { useEffect, useState } from "react";

interface MailTemplate {
  slug: string;
  title: string;
  subject: string;
  body_html: string;
  variables: string[];
}

export default function AdminMailTemplatesPage() {
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [selected, setSelected] = useState<MailTemplate | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/mail-templates")
      .then((r) => r.json())
      .then((d) => {
        setTemplates(d.templates || []);
        if (d.templates?.[0]) setSelected(d.templates[0]);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch("/api/admin/mail-templates", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(selected),
    });
    if (res.ok) setMsg("Mail template updated!");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Notification &amp; Mail Templates</h1>

      <div className="flex flex-wrap gap-2">
        {templates.map((t) => (
          <button
            key={t.slug}
            type="button"
            onClick={() => {
              setSelected(t);
              setMsg("");
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium border ${
              selected?.slug === t.slug
                ? "bg-primary-600 text-white border-primary-600"
                : "bg-white border-slate-200"
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>

      {selected && (
        <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500">
            Variables: {(selected.variables || []).map((v) => `{{${v}}}`).join(", ")}
          </p>
          <input
            type="text"
            value={selected.subject}
            onChange={(e) => setSelected({ ...selected, subject: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <textarea
            rows={8}
            value={selected.body_html}
            onChange={(e) => setSelected({ ...selected, body_html: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
          />
          <div className="flex items-center gap-4">
            <button type="submit" className="bg-accent-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
              Save Template
            </button>
            {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
