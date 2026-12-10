"use client";

import { useEffect, useState } from "react";

interface RedirectRow {
  id: number;
  source_path: string;
  destination_path: string;
  status_code: number;
}

export default function AdminRedirectsPage() {
  const [redirects, setRedirects] = useState<RedirectRow[]>([]);
  const [sourcePath, setSourcePath] = useState("");
  const [destPath, setDestPath] = useState("");
  const [statusCode, setStatusCode] = useState(301);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/seo/redirects");
    const data = await res.json();
    setRedirects(data.redirects || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/seo/redirects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source_path: sourcePath,
        destination_path: destPath,
        status_code: statusCode,
      }),
    });
    if (res.ok) {
      setSourcePath("");
      setDestPath("");
      setMsg("Redirect rule saved!");
      load();
    } else {
      const d = await res.json();
      setMsg(d.error || "Failed");
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/seo/redirects?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">301 / 302 Redirect Manager</h1>

      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl p-6 border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Source Path
          </label>
          <input
            type="text"
            placeholder="/old-hotel-url"
            value={sourcePath}
            onChange={(e) => setSourcePath(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Destination Path or URL
          </label>
          <input
            type="text"
            placeholder="/hotels/chennai"
            value={destPath}
            onChange={(e) => setDestPath(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            HTTP Status
          </label>
          <select
            value={statusCode}
            onChange={(e) => setStatusCode(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value={301}>301 Permanent</option>
            <option value={302}>302 Temporary</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-accent-500 hover:bg-accent-600 text-white font-semibold py-2 px-4 rounded-lg text-sm"
        >
          Add Redirect
        </button>
        {msg && <p className="md:col-span-4 text-sm text-emerald-700 font-medium">{msg}</p>}
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {redirects.map((r) => (
          <div key={r.id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <span className="font-mono font-semibold text-primary-600">
                {r.source_path}
              </span>{" "}
              → <span className="font-mono text-slate-700">{r.destination_path}</span>{" "}
              <span className="ml-2 text-xs bg-slate-100 px-2 py-0.5 rounded">
                {r.status_code}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(r.id)}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
