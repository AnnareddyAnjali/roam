"use client";

import { useEffect, useState } from "react";

interface RoomType {
  id: number;
  name: string;
  description: string | null;
}

export default function AdminRoomTypesPage() {
  const [items, setItems] = useState<RoomType[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function load() {
    const res = await fetch("/api/admin/room-types");
    const data = await res.json();
    setItems(data.roomTypes || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/room-types", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    setName("");
    setDescription("");
    load();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/admin/room-types?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Manage Room Types</h1>
      <form onSubmit={handleAdd} className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Room Type Name (e.g. Executive Suite)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="bg-accent-500 text-white px-5 py-2 rounded-lg text-sm font-semibold">
          Add Room Type
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {items.map((rt) => (
          <div key={rt.id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-semibold text-primary-600">{rt.name}</p>
              {rt.description && <p className="text-xs text-slate-500">{rt.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => handleDelete(rt.id)}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
