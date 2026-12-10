"use client";

import { useEffect, useState } from "react";

interface Property {
  id?: number;
  name: string;
  slug: string;
  city: string;
  city_slug?: string;
  address: string;
  description: string;
  h1_title: string;
  h2_subtitle: string;
  h3_highlights: string;
  price_range: string;
  amenities: string[];
  images: Array<{ url: string; alt?: string }>;
  couple_friendly: boolean;
  local_id_accepted: boolean;
  offers_hourly: boolean;
  offers_overnight: boolean;
  is_featured: boolean;
  checkin_time: string;
  checkout_time: string;
  commission_hourly_percentage: number;
  commission_overnight_percentage: number;
  vendor_id: number | null;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
  is_indexed: boolean;
  is_active: boolean;
}

const EMPTY: Property = {
  name: "",
  slug: "",
  city: "",
  address: "",
  description: "",
  h1_title: "",
  h2_subtitle: "",
  h3_highlights: "",
  price_range: "₹1,199 - ₹3,999",
  amenities: [],
  images: [],
  couple_friendly: true,
  local_id_accepted: true,
  offers_hourly: true,
  offers_overnight: true,
  is_featured: false,
  checkin_time: "12:00 PM",
  checkout_time: "11:00 AM",
  commission_hourly_percentage: 15,
  commission_overnight_percentage: 15,
  vendor_id: null,
  meta_title: "",
  meta_description: "",
  canonical_url: "",
  is_indexed: true,
  is_active: true,
};

export default function AdminPropertiesPage() {
  const [hotels, setHotels] = useState<Property[]>([]);
  const [vendors, setVendors] = useState<Array<{ id: number; full_name: string }>>([]);
  const [form, setForm] = useState<Property>(EMPTY);
  const [amenitiesText, setAmenitiesText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const [hRes, vRes] = await Promise.all([
      fetch("/api/hotels?all=true"),
      fetch("/api/admin/vendors"),
    ]);
    if (hRes.ok) setHotels((await hRes.json()).hotels || []);
    if (vRes.ok) setVendors((await vRes.json()).vendors || []);
  }

  useEffect(() => {
    load();
  }, []);

  function selectHotel(h: Property) {
    setForm({ ...EMPTY, ...h });
    setAmenitiesText((h.amenities || []).join(", "));
    setImageUrl(h.images?.[0]?.url || "");
    setImageAlt(h.images?.[0]?.alt || "");
    setMsg("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      amenities: amenitiesText
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
      images: imageUrl ? [{ url: imageUrl, alt: imageAlt || form.name }] : [],
    };
    const url = form.id ? `/api/hotels/${form.id}` : "/api/hotels";
    const method = form.id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setMsg("Property saved!");
      setForm(EMPTY);
      setAmenitiesText("");
      setImageUrl("");
      setImageAlt("");
      load();
    } else {
      setMsg("Failed to save property");
    }
  }

  async function toggleStatus(h: Property) {
    if (!h.id) return;
    await fetch(`/api/hotels/${h.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !h.is_active }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-600">Properties, Commissions &amp; SEO</h1>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY);
            setAmenitiesText("");
            setImageUrl("");
            setImageAlt("");
          }}
          className="text-sm font-semibold bg-primary-600 text-white px-4 py-2 rounded-lg"
        >
          + Add Property
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {hotels.map((h) => (
          <div key={h.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-primary-600">{h.name}</p>
              <p className="text-xs text-slate-500">
                /hotel/{h.city_slug}/{h.slug} · Hourly Comm: {h.commission_hourly_percentage ?? 15}%
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => toggleStatus(h)}
                className={`text-xs font-semibold px-3 py-1.5 rounded ${
                  h.is_active ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                }`}
              >
                {h.is_active ? "Published" : "Unpublished"}
              </button>
              <button
                type="button"
                onClick={() => selectHotel(h)}
                className="text-xs font-semibold px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200"
              >
                Edit Property &amp; SEO
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4"
      >
        <h2 className="text-lg font-bold text-primary-600">
          {form.id ? `Edit ${form.name}` : "Create Property"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Property Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="City (e.g. Chennai)"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="URL Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <input
          type="text"
          placeholder="Full Street Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          required
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={form.vendor_id || ""}
            onChange={(e) => setForm({ ...form, vendor_id: e.target.value ? Number(e.target.value) : null })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Assign Vendor (optional)</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>{v.full_name}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Hourly Commission %"
            value={form.commission_hourly_percentage}
            onChange={(e) => setForm({ ...form, commission_hourly_percentage: Number(e.target.value) })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Overnight Commission %"
            value={form.commission_overnight_percentage}
            onChange={(e) => setForm({ ...form, commission_overnight_percentage: Number(e.target.value) })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={form.couple_friendly} onChange={(e) => setForm({ ...form, couple_friendly: e.target.checked })} />
            Couple Friendly
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={form.local_id_accepted} onChange={(e) => setForm({ ...form, local_id_accepted: e.target.checked })} />
            Local ID Accepted
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={form.offers_hourly} onChange={(e) => setForm({ ...form, offers_hourly: e.target.checked })} />
            Offers Hourly
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={form.offers_overnight} onChange={(e) => setForm({ ...form, offers_overnight: e.target.checked })} />
            Offers Overnight
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
            Featured Property
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Amenities (comma-separated: Free Wi-Fi, AC, Parking)"
            value={amenitiesText}
            onChange={(e) => setAmenitiesText(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Price Range (e.g. ₹1,199 - ₹3,999)"
            value={form.price_range || ""}
            onChange={(e) => setForm({ ...form, price_range: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Primary Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Primary Image Alt Text (SEO)"
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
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

        <textarea
          rows={3}
          placeholder="Property Description"
          value={form.description || ""}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />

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
            Save Property
          </button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
