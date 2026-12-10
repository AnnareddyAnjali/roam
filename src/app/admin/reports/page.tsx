"use client";

import { useEffect, useState } from "react";

interface ReportsData {
  kpis: {
    gross_revenue: string;
    total_commission: string;
    total_refunds: string;
    total_bookings: string;
  };
  propertyPerformance: Array<{
    id: number;
    name: string;
    city: string;
    rating: number;
    booking_count: string;
    revenue: string;
  }>;
  vendorPerformance: Array<{
    id: number;
    full_name: string;
    email: string;
    property_count: string;
    booking_count: string;
    revenue: string;
  }>;
}

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  function exportCsv() {
    if (!data) return;
    const rows = [
      ["Property", "City", "Rating", "Bookings", "Revenue"],
      ...data.propertyPerformance.map((p) => [
        p.name,
        p.city,
        String(p.rating),
        p.booking_count,
        p.revenue,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "roam-rest-performance-report.csv";
    a.click();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-600">Reports &amp; Platform Analytics</h1>
        <button
          type="button"
          onClick={exportCsv}
          className="bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
        >
          Export Report CSV
        </button>
      </div>

      {data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold">Gross Revenue</p>
              <p className="text-2xl font-bold text-primary-600 mt-1">
                ₹{Math.round(Number(data.kpis.gross_revenue)).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold">Commission Earned</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                ₹{Math.round(Number(data.kpis.total_commission)).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold">Total Refunds</p>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                ₹{Math.round(Number(data.kpis.total_refunds)).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold">Total Bookings</p>
              <p className="text-2xl font-bold text-primary-600 mt-1">{data.kpis.total_bookings}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            <div className="p-4 font-bold text-primary-600">Property Performance</div>
            {data.propertyPerformance.map((p) => (
              <div key={p.id} className="p-4 flex justify-between items-center text-sm">
                <div>
                  <p className="font-semibold text-primary-600">{p.name} ({p.city})</p>
                  <p className="text-xs text-slate-500">Rating: ★ {Number(p.rating).toFixed(1)} · Bookings: {p.booking_count}</p>
                </div>
                <p className="font-bold text-accent-600">₹{Math.round(Number(p.revenue)).toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            <div className="p-4 font-bold text-primary-600">Vendor Performance</div>
            {data.vendorPerformance.map((v) => (
              <div key={v.id} className="p-4 flex justify-between items-center text-sm">
                <div>
                  <p className="font-semibold text-primary-600">{v.full_name} ({v.email})</p>
                  <p className="text-xs text-slate-500">Properties: {v.property_count} · Bookings: {v.booking_count}</p>
                </div>
                <p className="font-bold text-emerald-700">₹{Math.round(Number(v.revenue)).toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
