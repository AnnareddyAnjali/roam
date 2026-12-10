"use client";

import { useEffect, useState } from "react";

interface AssignedProperty {
  id: number;
  name: string;
  city: string;
  address: string;
  description: string;
  contact_email: string;
  contact_mobile: string;
  checkin_time: string;
  checkout_time: string;
  policies: string;
  cancellation_policy: string;
  amenities: string[];
}

export default function VendorPropertiesPage() {
  const [properties, setProperties] = useState<AssignedProperty[]>([]);
  const [selected, setSelected] = useState<AssignedProperty | null>(null);
  const [amenitiesText, setAmenitiesText] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/vendor/overview");
    if (res.ok) {
      const data = await res.json();
      setProperties(data.properties || []);
      if (data.properties?.[0] && !selected) {
        selectProp(data.properties[0]);
      }
    }
  }

  useEffect(() => {
    load();
  }, []);

  function selectProp(p: AssignedProperty) {
    setSelected({
      ...p,
      description: p.description || "",
      contact_email: p.contact_email || "",
      contact_mobile: p.contact_mobile || "",
      checkin_time: p.checkin_time || "12:00 PM",
      checkout_time: p.checkout_time || "11:00 AM",
      policies: p.policies || "",
      cancellation_policy: p.cancellation_policy || "",
    });
    setAmenitiesText((p.amenities || []).join(", "));
    setMsg("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch("/api/vendor/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "property",
        hotel_id: selected.id,
        ...selected,
        amenities: amenitiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    if (res.ok) {
      setMsg("Property profile updated!");
      load();
    } else {
      setMsg("Failed to update property");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Assigned Properties</h1>
        <p className="text-sm text-slate-600">
          Update property profile, contact info, check-in/out rules, amenities, and policies.
        </p>
      </div>

      {properties.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 text-sm text-slate-600">
          No properties are currently assigned to your vendor account. Please contact Platform Admin.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {properties.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectProp(p)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                  selected?.id === p.id
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {p.name} ({p.city})
              </button>
            ))}
          </div>

          {selected && (
            <form
              onSubmit={handleSave}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4"
            >
              <input
                type="text"
                placeholder="Address"
                value={selected.address}
                onChange={(e) => setSelected({ ...selected, address: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="email"
                  placeholder="Contact Email"
                  value={selected.contact_email}
                  onChange={(e) => setSelected({ ...selected, contact_email: e.target.value })}
                  className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  placeholder="Contact Phone"
                  value={selected.contact_mobile}
                  onChange={(e) => setSelected({ ...selected, contact_mobile: e.target.value })}
                  className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Check-in Time (e.g. 12:00 PM)"
                  value={selected.checkin_time}
                  onChange={(e) => setSelected({ ...selected, checkin_time: e.target.value })}
                  className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  placeholder="Check-out Time (e.g. 11:00 AM)"
                  value={selected.checkout_time}
                  onChange={(e) => setSelected({ ...selected, checkout_time: e.target.value })}
                  className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Amenities (comma-separated)"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Property Description"
                value={selected.description}
                onChange={(e) => setSelected({ ...selected, description: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Guest & Check-in Policies"
                value={selected.policies}
                onChange={(e) => setSelected({ ...selected, policies: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Cancellation Policy"
                value={selected.cancellation_policy}
                onChange={(e) =>
                  setSelected({ ...selected, cancellation_policy: e.target.value })
                }
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
                >
                  Save Property Details
                </button>
                {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
