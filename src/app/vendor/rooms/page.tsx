"use client";

import { useEffect, useState } from "react";

interface RoomRow {
  id?: number;
  hotel_id: number;
  hotel_name?: string;
  room_type: string;
  hourly_rate: number;
  daily_rate: number;
  rate_3h: number;
  rate_6h: number;
  rate_9h: number;
  rate_12h: number;
  rate_24h: number;
  max_occupancy: number;
  total_rooms_available: number;
}

export default function VendorRoomsPage() {
  const [properties, setProperties] = useState<Array<{ id: number; name: string }>>([]);
  const [rooms, setRooms] = useState<RoomRow[]>([]);
  const [form, setForm] = useState<RoomRow>({
    hotel_id: 0,
    room_type: "Deluxe Room",
    hourly_rate: 450,
    daily_rate: 2999,
    rate_3h: 1199,
    rate_6h: 1799,
    rate_9h: 2199,
    rate_12h: 2499,
    rate_24h: 2999,
    max_occupancy: 2,
    total_rooms_available: 5,
  });
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/vendor/overview");
    if (res.ok) {
      const data = await res.json();
      setProperties(data.properties || []);
      setRooms(data.rooms || []);
      if (data.properties?.[0] && !form.hotel_id) {
        setForm((prev) => ({ ...prev, hotel_id: data.properties[0].id }));
      }
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/vendor/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "room",
        room_id: form.id,
        ...form,
      }),
    });
    if (res.ok) {
      setMsg(form.id ? "Room updated!" : "Room created!");
      setForm({ ...form, id: undefined });
      load();
    } else {
      const d = await res.json();
      setMsg(d.error || "Failed to save room");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Room Types &amp; Pricing</h1>

      <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100">
        {rooms.map((r) => (
          <div key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900">
                {r.room_type} — {r.hotel_name}
              </p>
              <p className="text-xs text-slate-600">
                3h: ₹{r.rate_3h || "-"} · 6h: ₹{r.rate_6h || "-"} · 12h: ₹{r.rate_12h || "-"} · Daily: ₹{r.daily_rate} · Inventory: {r.total_rooms_available} rooms
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...r })}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"
            >
              Edit Rates
            </button>
          </div>
        ))}
      </div>

      {properties.length > 0 && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">
            {form.id ? "Edit Room Pricing" : "Add Room to Property"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={form.hotel_id}
              onChange={(e) => setForm({ ...form, hotel_id: Number(e.target.value) })}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Room Type"
              value={form.room_type}
              onChange={(e) => setForm({ ...form, room_type: e.target.value })}
              required
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "3 Hours (₹)", key: "rate_3h" },
              { label: "6 Hours (₹)", key: "rate_6h" },
              { label: "9 Hours (₹)", key: "rate_9h" },
              { label: "12 Hours (₹)", key: "rate_12h" },
              { label: "Daily Rate (₹)", key: "daily_rate" },
              { label: "Hourly Base (₹)", key: "hourly_rate" },
              { label: "Max Guests", key: "max_occupancy" },
              { label: "Total Rooms", key: "total_rooms_available" },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  {f.label}
                </label>
                <input
                  type="number"
                  value={Number((form as unknown as Record<string, number>)[f.key] || 0)}
                  onChange={(e) =>
                    setForm({ ...form, [f.key]: Number(e.target.value) })
                  }
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
            >
              {form.id ? "Update Room" : "Save Room"}
            </button>
            {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
