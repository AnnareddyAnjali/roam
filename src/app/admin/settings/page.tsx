"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({
    gsc_verification: "",
    ga4_id: "",
    gtm_id: "",
    sitemap_enabled: "true",
    robots_txt_extra: "Disallow: /admin\nDisallow: /vendor\nDisallow: /seo\nDisallow: /api/",
    organization_name: "Roam & Rest",
    organization_phone: "+91 98765 43210",
    organization_email: "hello@roamandrest.in",
    smtp_host: "",
    smtp_port: "587",
    smtp_user: "",
    smtp_pass: "",
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/seo/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings((prev) => ({ ...prev, ...d.settings }));
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/seo/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) setMsg("Settings saved!");
    else setMsg("Failed to save settings");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">
        System, SMTP Mail, Google Integrations &amp; robots.txt
      </h1>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Google Search Console Verification Code
            </label>
            <input
              type="text"
              placeholder="google-site-verification token"
              value={settings.gsc_verification || ""}
              onChange={(e) =>
                setSettings({ ...settings, gsc_verification: e.target.value })
              }
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Google Analytics 4 (GA4) Measurement ID
            </label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={settings.ga4_id || ""}
              onChange={(e) => setSettings({ ...settings, ga4_id: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Google Tag Manager (GTM) Container ID
            </label>
            <input
              type="text"
              placeholder="GTM-XXXXXXX"
              value={settings.gtm_id || ""}
              onChange={(e) => setSettings({ ...settings, gtm_id: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Organization Name (Schema)
            </label>
            <input
              type="text"
              value={settings.organization_name || ""}
              onChange={(e) =>
                setSettings({ ...settings, organization_name: e.target.value })
              }
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Support Phone (Schema)
            </label>
            <input
              type="text"
              value={settings.organization_phone || ""}
              onChange={(e) =>
                setSettings({ ...settings, organization_phone: e.target.value })
              }
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Support Email (Schema)
            </label>
            <input
              type="email"
              value={settings.organization_email || ""}
              onChange={(e) =>
                setSettings({ ...settings, organization_email: e.target.value })
              }
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* SMTP Auto-Mail Configuration */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h2 className="text-sm font-bold text-primary-600">
            SMTP Auto-Email Configuration (Bookings, Enquiries &amp; Replies)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="SMTP Host (e.g. smtp.gmail.com)"
              value={settings.smtp_host || ""}
              onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Port (587 or 465)"
              value={settings.smtp_port || ""}
              onChange={(e) => setSettings({ ...settings, smtp_port: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="SMTP Username"
              value={settings.smtp_user || ""}
              onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="password"
              placeholder="SMTP Password / App Key"
              value={settings.smtp_pass || ""}
              onChange={(e) => setSettings({ ...settings, smtp_pass: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            robots.txt Disallow Rules (one per line)
          </label>
          <textarea
            rows={3}
            value={settings.robots_txt_extra || ""}
            onChange={(e) =>
              setSettings({ ...settings, robots_txt_extra: e.target.value })
            }
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={settings.sitemap_enabled !== "false"}
            onChange={(e) =>
              setSettings({
                ...settings,
                sitemap_enabled: e.target.checked ? "true" : "false",
              })
            }
          />
          Enable Automatic XML Sitemap (/sitemap.xml)
        </label>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
          >
            Save Settings
          </button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
