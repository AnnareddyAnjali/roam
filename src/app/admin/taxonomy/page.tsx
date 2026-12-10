"use client";

import { useEffect, useState } from "react";

interface TaxItem {
  id: number;
  type: "tag" | "label";
  name: string;
  slug: string;
}

export default function AdminTaxonomyPage() {
  const [items, setItems] = useState<TaxItem[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<"tag" | "label">("tag");

  async function load() {
    const res = await fetch("/api/admin/taxonomy");
    const data = await res.json();
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, type }),
    });
    setName("");
    load();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/admin/taxonomy?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Amenities (Tags) &amp; Property Highlights (Labels)</h1>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-wrap gap-3">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "tag" | "label")}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="tag">Amenity Tag</option>
          <option value="label">Property Highlight Label</option>
        </select>
        <input
          type="text"
          placeholder="Name (e.g. Rooftop Pool, Near Airport)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="bg-accent-500 text-white px-5 py-2 rounded-lg text-sm font-semibold">
          Add Item
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(["tag", "label"] as const).map((kind) => (
          <div key={kind} className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            <div className="p-4 font-bold text-primary-600">
              {kind === "tag" ? "Amenity Tags" : "Property Highlight Labels"}
            </div>
            {items.filter((i) => i.type === kind).map((item) => (
              <div key={item.id} className="p-3.5 flex items-center justify-between text-sm">
                <span>{item.name}</span>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
