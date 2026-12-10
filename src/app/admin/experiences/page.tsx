"use client";

import { useEffect, useState } from "react";

interface Experience {
  id?: number;
  title: string;
  slug: string;
  city: string;
  price: number;
  duration: string;
  short_description: string;
  description: string;
  image_path: string;
  image_alt: string;
}

const EMPTY: Experience = {
  title: "",
  slug: "",
  city: "Goa",
  price: 1999,
  duration: "6 Hours",
  short_description: "",
  description: "",
  image_path: "",
  image_alt: "",
};

export default function AdminExperiencesPage() {
  const [items, setItems] = useState<Experience[]>([]);
  const [form, setForm] = useState<Experience>(EMPTY);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/experiences");
    const data = await res.json();
    setItems(data.experiences || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/experiences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMsg("Experience created!");
      setForm(EMPTY);
      load();
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    await fetch(`/api/experiences?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Manage Curated Experiences</h1>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {items.map((exp) => (
          <div key={exp.id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-bold text-primary-600">{exp.title}</p>
              <p className="text-xs text-slate-500">
                {exp.city} · {exp.duration} · ₹{Number(exp.price).toLocaleString("en-IN")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(exp.id)}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <h2 className="font-bold text-primary-600">Add Experience</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Experience Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Price (₹)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Duration (e.g. 6 Hours)"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Image URL"
            value={form.image_path}
            onChange={(e) => setForm({ ...form, image_path: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Image Alt Text"
            value={form.image_alt}
            onChange={(e) => setForm({ ...form, image_alt: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Short Description"
          value={form.short_description}
          onChange={(e) => setForm({ ...form, short_description: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          placeholder="Full Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <div className="flex items-center gap-4">
          <button type="submit" className="bg-accent-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
            Save Experience
          </button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
