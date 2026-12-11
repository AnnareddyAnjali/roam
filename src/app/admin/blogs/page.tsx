"use client";

import { useEffect, useState } from "react";
import { RichHtmlEditor } from "@/components/editor/RichHtmlEditor";

interface BlogPost {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  h1_title: string;
  cover_image: string;
  cover_alt: string;
  category: string;
  tags: string[];
  internal_links: Array<{ label: string; url: string }>;
  status: "draft" | "scheduled" | "published";
  publish_frequency: "once" | "daily" | "weekly";
  scheduled_at: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
  is_indexed: boolean;
}

const EMPTY_BLOG: BlogPost = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  h1_title: "",
  cover_image: "",
  cover_alt: "",
  category: "City Guides",
  tags: [],
  internal_links: [],
  status: "draft",
  publish_frequency: "once",
  scheduled_at: "",
  meta_title: "",
  meta_description: "",
  canonical_url: "",
  is_indexed: true,
};

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [form, setForm] = useState<BlogPost>(EMPTY_BLOG);
  const [tagsText, setTagsText] = useState("");
  const [linksText, setLinksText] = useState("");
  const [msg, setMsg] = useState("");

  async function loadBlogs() {
    const res = await fetch("/api/blogs?all=true");
    const data = await res.json();
    setBlogs(data.blogs || []);
  }

  useEffect(() => {
    loadBlogs();
  }, []);

  function selectBlog(b: BlogPost) {
    setForm({
      ...EMPTY_BLOG,
      ...b,
      scheduled_at: b.scheduled_at ? b.scheduled_at.slice(0, 16) : "",
    });
    setTagsText((b.tags || []).join(", "));
    setLinksText(
      (b.internal_links || []).map((l) => `${l.label} | ${l.url}`).join("\n")
    );
    setMsg("");
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "roam-and-rest/blogs");
    setMsg("Uploading image to Cloudinary...");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setForm((prev) => ({ ...prev, cover_image: data.url }));
      setMsg("Image uploaded!");
    } else {
      setMsg(data.error || "Upload failed");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      internal_links: linksText
        .split("\n")
        .map((line) => {
          const [label, url] = line.split("|").map((s) => s.trim());
          return label && url ? { label, url } : null;
        })
        .filter(Boolean),
    };

    const url = form.id ? `/api/blogs/${form.id}` : "/api/blogs";
    const method = form.id ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setMsg(form.id ? "Blog updated!" : "Blog created!");
      setForm(EMPTY_BLOG);
      setTagsText("");
      setLinksText("");
      loadBlogs();
    } else {
      const err = await res.json();
      setMsg(err.error || "Save failed");
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    await fetch(`/api/blogs/${id}`, { method: "DELETE" });
    if (form.id === id) setForm(EMPTY_BLOG);
    loadBlogs();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-600">Write &amp; Manage Articles</h1>
          <p className="text-sm text-slate-500">Visual &amp; HTML editor with drafting, future scheduling, and SEO metadata.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_BLOG);
            setTagsText("");
            setLinksText("");
          }}
          className="text-sm font-semibold bg-rose-600 text-white px-4 py-2 rounded-xl"
        >
          + New Article
        </button>
      </div>

      {/* Existing Blogs */}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {blogs.map((b) => (
          <div key={b.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-primary-600">{b.title}</p>
              <p className="text-xs text-slate-500">
                /blog/{b.slug} · <span className="uppercase font-semibold">{b.status}</span> ·{" "}
                {b.publish_frequency}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => selectBlog(b)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(b.id)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Blog Editor */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl p-6 border border-slate-200 space-y-5 shadow-sm"
      >
        <h2 className="text-lg font-bold text-primary-600">
          {form.id ? "Edit Article" : "Write New Article"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Article Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="URL Slug (auto-generated if empty)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as BlogPost["status"] })
            }
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          >
            <option value="draft">Draft (Hidden)</option>
            <option value="scheduled">Scheduled (Future Date)</option>
            <option value="published">Published (Live)</option>
          </select>

          <select
            value={form.publish_frequency}
            onChange={(e) =>
              setForm({
                ...form,
                publish_frequency: e.target.value as BlogPost["publish_frequency"],
              })
            }
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          >
            <option value="once">One-time</option>
            <option value="daily">Daily Cadence</option>
            <option value="weekly">Weekly Cadence</option>
          </select>

          <input
            type="datetime-local"
            value={form.scheduled_at}
            onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Category (e.g. City Guides)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Tags (comma-separated: Chennai, Hourly Hotels)"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <input
            type="text"
            placeholder="Cover Image URL (or upload below)"
            value={form.cover_image}
            onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Cover Image Alt Text (SEO)"
            value={form.cover_alt}
            onChange={(e) => setForm({ ...form, cover_alt: e.target.value })}
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Upload Cover Image to Cloudinary (PNG, JPG, WEBP)
          </label>
          <input type="file" accept="image/*" onChange={handleImageUpload} className="text-sm" />
        </div>

        <textarea
          rows={2}
          placeholder="Short Excerpt"
          value={form.excerpt}
          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
        />

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2">
            Article Body (Visual Editor / HTML Source / Live Preview)
          </label>
          <RichHtmlEditor
            key={form.id || "new-blog"}
            value={form.content}
            onChange={(html) => setForm({ ...form, content: html })}
            minHeight="280px"
          />
        </div>

        <textarea
          rows={2}
          placeholder="Internal Links (one per line: Label | /hotels/chennai)"
          value={linksText}
          onChange={(e) => setLinksText(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Meta Title"
            value={form.meta_title}
            onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Canonical URL (optional)"
            value={form.canonical_url}
            onChange={(e) => setForm({ ...form, canonical_url: e.target.value })}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <textarea
          rows={2}
          placeholder="Meta Description"
          value={form.meta_description}
          onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
        />

        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={form.is_indexed}
            onChange={(e) => setForm({ ...form, is_indexed: e.target.checked })}
          />
          Index this blog post in search engines
        </label>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
          >
            {form.id ? "Update Article" : "Publish / Save Article"}
          </button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
