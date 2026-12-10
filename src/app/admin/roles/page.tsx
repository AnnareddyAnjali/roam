"use client";

import { useEffect, useState } from "react";

interface Role {
  id?: number;
  name: string;
  slug: string;
  description: string;
  permissions: string[];
}

const ALL_PERMISSIONS = [
  "manage_hotels",
  "manage_rooms",
  "manage_inventory",
  "manage_bookings",
  "manage_refunds",
  "manage_vendors",
  "manage_users",
  "manage_roles",
  "manage_coupons",
  "manage_experiences",
  "manage_content",
  "manage_seo",
  "manage_blogs",
  "manage_support",
  "manage_reports",
  "manage_settings",
];

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [perms, setPerms] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/admin/roles");
    if (res.ok) {
      const data = await res.json();
      setRoles(data.roles || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function togglePerm(p: string) {
    setPerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, permissions: perms }),
    });
    if (res.ok) {
      setMsg("Role & permissions saved!");
      setName("");
      setDescription("");
      setPerms([]);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Roles &amp; Module-Level Permissions</h1>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {roles.map((r) => (
          <div key={r.slug} className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-bold text-primary-600">
                {r.name} <span className="font-mono text-xs text-slate-400">({r.slug})</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setName(r.name);
                  setDescription(r.description || "");
                  setPerms(r.permissions || []);
                }}
                className="text-xs font-semibold px-3 py-1 rounded bg-slate-100"
              >
                Edit Permissions
              </button>
            </div>
            <p className="text-xs text-slate-500">{r.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {(r.permissions || []).map((p) => (
                <span key={p} className="text-[11px] bg-primary-50 text-primary-600 px-2 py-0.5 rounded font-medium">
                  {p}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <h2 className="font-bold text-primary-600">Create / Update Role</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Role Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ALL_PERMISSIONS.map((p) => (
            <label key={p} className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={perms.includes(p)}
                onChange={() => togglePerm(p)}
              />
              {p}
            </label>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" className="bg-accent-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
            Save Role
          </button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
