"use client";

import { useEffect, useState } from "react";

interface Vendor {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  is_active: boolean;
  assigned_properties: string;
}

interface PartnerReq {
  id: number;
  property_name: string;
  owner_name: string;
  email: string;
  phone: string;
  city: string;
  property_type: string;
  total_rooms: number;
  status: string;
}

interface HotelOpt {
  id: number;
  name: string;
  city: string;
  vendor_id: number | null;
}

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [partners, setPartners] = useState<PartnerReq[]>([]);
  const [hotels, setHotels] = useState<HotelOpt[]>([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    role: "hotel_admin",
    assign_hotel_id: "",
  });
  const [assignVendorId, setAssignVendorId] = useState("");
  const [assignHotelId, setAssignHotelId] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/admin/vendors");
    if (res.ok) {
      const data = await res.json();
      setVendors(data.vendors || []);
      setPartners(data.partners || []);
      setHotels(data.hotels || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreateVendor(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/vendors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMsg("Vendor account created!");
      setForm({ full_name: "", email: "", phone: "", password: "", role: "hotel_admin", assign_hotel_id: "" });
      load();
    }
  }

  async function toggleVendor(v: Vendor) {
    await fetch("/api/admin/vendors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendor_id: v.id, is_active: !v.is_active }),
    });
    load();
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!assignHotelId) return;
    await fetch("/api/admin/vendors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "assign_property",
        vendor_id: assignVendorId || null,
        hotel_id: Number(assignHotelId),
      }),
    });
    setMsg("Property assignment updated!");
    load();
  }

  async function approvePartner(p: PartnerReq) {
    await fetch("/api/admin/vendors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: p.owner_name,
        email: p.email,
        phone: p.phone,
        role: "hotel_admin",
        partner_registration_id: p.id,
      }),
    });
    setMsg(`Approved ${p.property_name} & activated vendor account!`);
    load();
  }

  async function rejectPartner(id: number) {
    await fetch("/api/admin/vendors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "partner_status", partner_id: id, status: "rejected" }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-600">Vendor Management &amp; Partner Onboarding</h1>
          <p className="text-sm text-slate-600">
            Admin-controlled vendor creation, approval, suspension, and property assignment.
          </p>
        </div>
        {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
      </div>

      {/* Create Vendor */}
      <form onSubmit={handleCreateVendor} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <h2 className="font-bold text-primary-600">Create / Activate Vendor Account</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Vendor / Partner Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="tel"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="password"
            placeholder="Temporary Password (default: vendor123)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="hotel_admin">Hotel Partner Admin</option>
            <option value="desk">Front Desk Staff</option>
            <option value="receptionist">Receptionist</option>
          </select>
          <select
            value={form.assign_hotel_id}
            onChange={(e) => setForm({ ...form, assign_hotel_id: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Assign Property (optional)</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>{h.name} ({h.city})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="bg-accent-500 text-white px-5 py-2 rounded-xl text-sm font-semibold">
          Create Vendor
        </button>
      </form>

      {/* Assign Property to Vendor */}
      <form onSubmit={handleAssign} className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Vendor</label>
          <select
            value={assignVendorId}
            onChange={(e) => setAssignVendorId(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Select Vendor</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>{v.full_name} ({v.email})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Property</label>
          <select
            value={assignHotelId}
            onChange={(e) => setAssignHotelId(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Select Property</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>{h.name} ({h.city})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
          Assign Property
        </button>
      </form>

      {/* Vendors List */}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        <div className="p-4 font-bold text-primary-600">Platform Vendors ({vendors.length})</div>
        {vendors.map((v) => (
          <div key={v.id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-semibold text-primary-600">{v.full_name} ({v.email})</p>
              <p className="text-xs text-slate-500">
                Role: {v.role} · Assigned Properties: {v.assigned_properties}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleVendor(v)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${
                v.is_active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
              }`}
            >
              {v.is_active ? "Active (Click to Suspend)" : "Suspended (Activate)"}
            </button>
          </div>
        ))}
      </div>

      {/* Partner Inquiries */}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        <div className="p-4 font-bold text-primary-600">Partner Property Registrations ({partners.length})</div>
        {partners.map((p) => (
          <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-bold text-primary-600">{p.property_name} — {p.city}</p>
              <p className="text-xs text-slate-500">
                Owner: {p.owner_name} ({p.email} · {p.phone}) · {p.property_type} · {p.total_rooms} rooms
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold px-2.5 py-1 rounded bg-slate-100">{p.status}</span>
              {p.status === "pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => approvePartner(p)}
                    className="text-xs font-semibold px-3 py-1.5 rounded bg-emerald-600 text-white"
                  >
                    Approve &amp; Create Vendor
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectPartner(p.id)}
                    className="text-xs font-semibold px-3 py-1.5 rounded bg-red-50 text-red-600"
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
