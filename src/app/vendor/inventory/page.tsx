"use client";

import { useEffect, useState } from "react";

interface InventoryRow {
  id: number;
  hotel_name: string;
  room_type: string;
  date: string;
  total_rooms: number;
  is_blocked: boolean;
  price_override: number | null;
}

export default function VendorInventoryPage() {
  const [rooms, setRooms] = useState<Array<{ id: number; hotel_id: number; hotel_name: string; room_type: string }>>([]);
  const [items, setItems] = useState<InventoryRow[]>([]);
  const [roomId, setRoomId] = useState(0);
  const [date, setDate] = useState("");
  const [totalRooms, setTotalRooms] = useState(5);
  const [isBlocked, setIsBlocked] = useState(false);
  const [priceOverride, setPriceOverride] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const [ov, inv] = await Promise.all([
      fetch("/api/vendor/overview").then((r) => r.json()),
      fetch("/api/admin/inventory").then((r) => r.json()),
    ]);
    setRooms(ov.rooms || []);
    if (ov.rooms?.[0] && !roomId) setRoomId(ov.rooms[0].id);
    setItems(inv.inventory || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const selectedRoom = rooms.find((r) => r.id === roomId);
    if (!selectedRoom) return;

    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hotel_id: selectedRoom.hotel_id,
        room_id: selectedRoom.id,
        date,
        total_rooms: totalRooms,
        is_blocked: isBlocked,
        price_override: priceOverride ? Number(priceOverride) : null,
      }),
    });
    if (res.ok) {
      setMsg("Inventory updated for " + date);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Inventory &amp; Stop-Sale Calendar</h1>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl p-6 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Room</label>
          <select
            value={roomId}
            onChange={(e) => setRoomId(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.hotel_name} — {r.room_type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Available Rooms</label>
          <input
            type="number"
            min={0}
            value={totalRooms}
            onChange={(e) => setTotalRooms(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Seasonal Price Override (₹)</label>
          <input
            type="number"
            placeholder="Optional"
            value={priceOverride}
            onChange={(e) => setPriceOverride(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium pb-2">
          <input
            type="checkbox"
            checked={isBlocked}
            onChange={(e) => setIsBlocked(e.target.checked)}
          />
          Block Date / Stop-Sale
        </label>
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm"
        >
          Save Availability
        </button>
        {msg && <p className="md:col-span-3 text-sm font-medium text-emerald-700">{msg}</p>}
      </form>

      <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100">
        {items.map((item) => (
          <div key={item.id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-bold text-slate-900">
                {new Date(item.date).toLocaleDateString("en-IN")} — {item.hotel_name} ({item.room_type})
              </p>
              <p className="text-xs text-slate-500">
                Rooms: {item.total_rooms} {item.price_override ? `· Override: ₹${item.price_override}` : ""}
              </p>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                item.is_blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {item.is_blocked ? "STOP-SALE" : "AVAILABLE"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
