"use client";

import { useEffect, useState } from "react";

interface Coupon {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
  min_booking_amount: number;
  is_active: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("percent");
  const [discountValue, setDiscountValue] = useState(15);
  const [minAmount, setMinAmount] = useState(999);

  async function load() {
    const res = await fetch("/api/coupons");
    if (res.ok) {
      const data = await res.json();
      setCoupons(data.coupons || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discount_type: discountType,
        discount_value: discountValue,
        min_booking_amount: minAmount,
      }),
    });
    setCode("");
    load();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/coupons?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Coupon &amp; Promotion Management</h1>
      <form onSubmit={handleAdd} className="bg-white rounded-2xl p-6 border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <input
          type="text"
          placeholder="Code (e.g. ROAM25)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm uppercase"
        />
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="percent">Percent (%)</option>
          <option value="fixed">Fixed (₹)</option>
        </select>
        <input
          type="number"
          placeholder="Value"
          value={discountValue}
          onChange={(e) => setDiscountValue(Number(e.target.value))}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Min Booking (₹)"
          value={minAmount}
          onChange={(e) => setMinAmount(Number(e.target.value))}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="bg-accent-500 text-white py-2 px-4 rounded-lg text-sm font-semibold">
          Create Coupon
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {coupons.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-mono font-bold text-primary-600">{c.code}</p>
              <p className="text-xs text-slate-500">
                {c.discount_type === "percent" ? `${c.discount_value}% off` : `₹${c.discount_value} off`} · Min ₹{c.min_booking_amount}
              </p>
            </div>
            <button type="button" onClick={() => handleDelete(c.id)} className="text-xs font-semibold text-red-600">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
