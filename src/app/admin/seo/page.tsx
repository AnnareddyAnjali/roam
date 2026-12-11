"use client";

import { useEffect, useState } from "react";
import { RichHtmlEditor } from "@/components/editor/RichHtmlEditor";

interface SeoPage {
  page_key: string;
  route_path: string;
  page_name: string;
  h1_title: string | null;
  h2_headings: string[];
  h3_headings: string[];
  body_content: string | null;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  is_indexed: boolean;
  include_in_sitemap: boolean;
}

export default function AdminSeoPages() {
  const [pages, setPages] = useState<SeoPage[]>([]);
  const [selected, setSelected] = useState<SeoPage | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/seo/pages")
      .then((r) => r.json())
      .then((d) => {
        setPages(d.pages || []);
        if (d.pages?.[0]) setSelected(d.pages[0]);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setMsg("Saving...");
    const res = await fetch("/api/seo/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(selected),
    });
    if (res.ok) {
      const data = await res.json();
      setPages((prev) =>
        prev.map((p) => (p.page_key === data.page.page_key ? data.page : p))
      );
      setMsg("Saved SEO & HTML content for " + selected.page_name);
    } else {
      setMsg("Failed to save");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">
        Pages, Headings (H1/H2/H3), HTML Content &amp; Metadata
      </h1>

      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.page_key}
            type="button"
            onClick={() => {
              setSelected(p);
              setMsg("");
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium border ${
              selected?.page_key === p.page_key
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            {p.page_name} ({p.route_path})
          </button>
        ))}
      </div>

      {selected && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl p-6 border border-slate-200 space-y-5 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Meta Title
              </label>
              <input
                type="text"
                value={selected.meta_title || ""}
                onChange={(e) =>
                  setSelected({ ...selected, meta_title: e.target.value })
                }
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Canonical URL (optional override)
              </label>
              <input
                type="text"
                value={selected.canonical_url || ""}
                onChange={(e) =>
                  setSelected({ ...selected, canonical_url: e.target.value })
                }
                placeholder="https://roamandrest.in/..."
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Meta Description
            </label>
            <textarea
              rows={2}
              value={selected.meta_description || ""}
              onChange={(e) =>
                setSelected({ ...selected, meta_description: e.target.value })
              }
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Primary H1 Heading
            </label>
            <input
              type="text"
              value={selected.h1_title || ""}
              onChange={(e) =>
                setSelected({ ...selected, h1_title: e.target.value })
              }
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                H2 Headings (one per line)
              </label>
              <textarea
                rows={3}
                value={(selected.h2_headings || []).join("\n")}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    h2_headings: e.target.value.split("\n"),
                  })
                }
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                H3 Headings (one per line)
              </label>
              <textarea
                rows={3}
                value={(selected.h3_headings || []).join("\n")}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    h3_headings: e.target.value.split("\n"),
                  })
                }
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Page Content (Visual Editor / HTML Format — H1, H2, H3, Bold, Links)
            </label>
            <RichHtmlEditor
              key={selected.page_key}
              value={selected.body_content || ""}
              onChange={(html) => setSelected({ ...selected, body_content: html })}
              minHeight="220px"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={selected.is_indexed}
                onChange={(e) =>
                  setSelected({ ...selected, is_indexed: e.target.checked })
                }
              />
              Allow Indexing (index/follow)
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={selected.include_in_sitemap}
                onChange={(e) =>
                  setSelected({ ...selected, include_in_sitemap: e.target.checked })
                }
              />
              Include in XML Sitemap
            </label>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
            >
              Save SEO &amp; Content Changes
            </button>
            {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
