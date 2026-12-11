"use client";

import { useEffect, useState } from "react";

interface Destination {
  id?: number;
  name: string;
  slug: string;
  state: string;
  tagline: string;
  description: string;
  h1_title: string;
  h2_subtitle: string;
  h3_highlights: string;
  hero_image: string;
  hero_image_alt: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
  is_indexed: boolean;
}

const EMPTY: Destination = {
  name: "",
  slug: "",
  state: "",
  tagline: "",
  description: "",
  h1_title: "",
  h2_subtitle: "",
  h3_highlights: "",
  hero_image: "",
  hero_image_alt: "",
  meta_title: "",
  meta_description: "",
  canonical_url: "",
  is_indexed: true,
};

export default function AdminDestinationsPage() {
  const [items, setItems] = useState<Destination[]>([]);
  const [form, setForm] = useState<Destination>(EMPTY);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/destinations");
    const data = await res.json();
    setItems(data.destinations || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCityImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "roam-and-rest/cities");
    setMsg("Uploading city image...");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setForm((prev) => ({ ...prev, hero_image: data.url }));
      setMsg("City image uploaded!");
    } else {
      setMsg(data.error || "Upload failed");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const url = form.id ? `/api/destinations/${form.id}` : "/api/destinations";
    const method = form.id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMsg("Destination saved!");
      setForm(EMPTY);
      load();
    } else {
      setMsg("Error saving destination");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-600">Destination Pages SEO</h1>
        <button
          type="button"
          onClick={() => setForm(EMPTY)}
          className="text-sm font-semibold bg-primary-600 text-white px-4 py-2 rounded-lg"
        >
          + New Destination
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {items.map((d) => (
          <div key={d.id} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-primary-600">Hotels in {d.name}</p>
              <p className="text-xs text-slate-500">/hotels/{d.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...EMPTY, ...d })}
              className="text-xs font-semibold px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200"
            >
              Edit SEO &amp; Content
            </button>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4"
      >
        <h2 className="text-lg font-bold text-primary-600">
          {form.id ? `Edit ${form.name}` : "Add Destination Page"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="City Name (e.g. Chennai)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Slug (e.g. chennai)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="State (e.g. Tamil Nadu)"
            value={form.state || ""}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <input
          type="text"
          placeholder="H1 Heading"
          value={form.h1_title || ""}
          onChange={(e) => setForm({ ...form, h1_title: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="H2 Subtitle"
            value={form.h2_subtitle || ""}
            onChange={(e) => setForm({ ...form, h2_subtitle: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="H3 Highlights"
            value={form.h3_highlights || ""}
            onChange={(e) => setForm({ ...form, h3_highlights: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Destination Description"
          value={form.description || ""}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Hero Image URL (or upload below)"
            value={form.hero_image || ""}
            onChange={(e) => setForm({ ...form, hero_image: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Hero Image Alt Text"
            value={form.hero_image_alt || ""}
            onChange={(e) => setForm({ ...form, hero_image_alt: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Upload New City Image (Homepage Trending Destinations)
          </label>
          <input type="file" accept="image/*" onChange={handleCityImageUpload} className="text-sm" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Meta Title"
            value={form.meta_title || ""}
            onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Canonical URL (optional)"
            value={form.canonical_url || ""}
            onChange={(e) => setForm({ ...form, canonical_url: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Meta Description"
          value={form.meta_description || ""}
          onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={form.is_indexed}
            onChange={(e) => setForm({ ...form, is_indexed: e.target.checked })}
          />
          Allow Search Engine Indexing
        </label>
        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
          >
            Save Destination
          </button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
