"use client";

import { useEffect, useState } from "react";

interface UserRow {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: string;
  is_active: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "", role: "user" });
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMsg("User created!");
      setForm({ full_name: "", email: "", phone: "", password: "", role: "user" });
      load();
    }
  }

  async function updateUser(id: number, updates: { role?: string; is_active?: boolean }) {
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    load();
  }

  const visible = users.filter(
    (u) =>
      !search ||
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-600">User Management</h1>
        {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl p-6 border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input
          type="text"
          placeholder="Full Name"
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
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="user">Customer</option>
          <option value="hotel_admin">Hotel Partner</option>
          <option value="desk">Front Desk</option>
          <option value="seo_editor">SEO Editor</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" className="bg-accent-500 text-white rounded-lg text-sm font-semibold py-2">
          + Add User
        </button>
      </form>

      <input
        type="text"
        placeholder="Search users by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm"
      />

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {visible.map((u) => (
          <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-bold text-primary-600">{u.full_name}</p>
              <p className="text-xs text-slate-500">{u.email} {u.phone ? `· ${u.phone}` : ""}</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={u.role}
                onChange={(e) => updateUser(u.id, { role: e.target.value })}
                className="border border-slate-300 rounded-lg px-2 py-1 text-xs"
              >
                <option value="user">user</option>
                <option value="hotel_admin">hotel_admin</option>
                <option value="desk">desk</option>
                <option value="seo_editor">seo_editor</option>
                <option value="admin">admin</option>
              </select>
              <button
                type="button"
                onClick={() => updateUser(u.id, { is_active: !u.is_active })}
                className={`text-xs font-semibold px-3 py-1 rounded-lg ${
                  u.is_active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                }`}
              >
                {u.is_active ? "Active" : "Blocked"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
