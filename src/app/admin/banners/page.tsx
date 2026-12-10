"use client";

import { useEffect, useState } from "react";

interface Banner {
  id: number;
  heading1: string;
  heading2_highlight: string;
  description: string;
  image_path: string;
}

interface Promo {
  id: number;
  title: string;
  image_path: string;
  link: string;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [promos, setPromos] = useState<Promo[]>([]);
  const [kind, setKind] = useState<"hero" | "promo">("hero");
  const [heading1, setHeading1] = useState("");
  const [highlight, setHighlight] = useState("");
  const [description, setDescription] = useState("");
  const [imagePath, setImagePath] = useState("");
  const [link, setLink] = useState("/hotels");

  async function load() {
    const res = await fetch("/api/banners");
    const data = await res.json();
    setBanners(data.banners || []);
    setPromos(data.promoBanners || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        kind === "promo"
          ? { kind: "promo", title: heading1, image_path: imagePath, link }
          : { heading1, heading2_highlight: highlight, description, image_path: imagePath, cta_link: link }
      ),
    });
    setHeading1("");
    setHighlight("");
    setDescription("");
    setImagePath("");
    load();
  }

  async function handleDelete(id: number, targetKind: "hero" | "promo") {
    await fetch(`/api/banners?id=${id}&kind=${targetKind}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Offer Banners &amp; Promotional Ads</h1>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as "hero" | "promo")}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="hero">Offers Carousel Banner</option>
            <option value="promo">Promotional Ad Card</option>
          </select>
          <input
            type="text"
            placeholder={kind === "promo" ? "Ad Title" : "Offer Heading"}
            value={heading1}
            onChange={(e) => setHeading1(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          {kind === "hero" && (
            <input
              type="text"
              placeholder="Badge / Highlight (e.g. Use Code ROAM20)"
              value={highlight}
              onChange={(e) => setHighlight(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          )}
          <input
            type="text"
            placeholder="Image URL"
            value={imagePath}
            onChange={(e) => setImagePath(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Target Link (e.g. /hotels/goa)"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        {kind === "hero" && (
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        )}
        <button type="submit" className="bg-accent-500 text-white px-5 py-2 rounded-xl text-sm font-semibold">
          Publish Banner
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          <div className="p-4 font-bold text-primary-600">Offer Banners ({banners.length})</div>
          {banners.map((b) => (
            <div key={b.id} className="p-4 flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold">{b.heading1}</p>
                <p className="text-xs text-slate-500">{b.heading2_highlight}</p>
              </div>
              <button type="button" onClick={() => handleDelete(b.id, "hero")} className="text-xs text-red-600 font-semibold">
                Delete
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          <div className="p-4 font-bold text-primary-600">Promotional Ads ({promos.length})</div>
          {promos.map((p) => (
            <div key={p.id} className="p-4 flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold">{p.title}</p>
                <p className="text-xs text-slate-500">{p.link}</p>
              </div>
              <button type="button" onClick={() => handleDelete(p.id, "promo")} className="text-xs text-red-600 font-semibold">
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
