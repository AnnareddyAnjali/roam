import type { MetadataRoute } from "next";
import { queryDb } from "@/lib/db";
import { SITE_URL, getSiteSettings } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings();
  if (settings.sitemap_enabled === "false") {
    return [];
  }

  const entries: MetadataRoute.Sitemap = [];

  // 1. Static / SEO-managed pages
  const pages = await queryDb<{
    route_path: string;
    updated_at: string;
    is_indexed: boolean;
    include_in_sitemap: boolean;
  }>(
    "SELECT route_path, updated_at, is_indexed, include_in_sitemap FROM seo_pages WHERE is_indexed = TRUE AND include_in_sitemap = TRUE"
  );

  if (pages.length > 0) {
    for (const p of pages) {
      entries.push({
        url: `${SITE_URL}${p.route_path === "/" ? "" : p.route_path}`,
        lastModified: new Date(p.updated_at),
        changeFrequency: p.route_path === "/" ? "daily" : "weekly",
        priority: p.route_path === "/" ? 1.0 : 0.8,
      });
    }
  } else {
    entries.push(
      { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
      { url: `${SITE_URL}/hotels`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
      { url: `${SITE_URL}/blog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
      { url: `${SITE_URL}/contact-us`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 }
    );
  }

  // 2. Destination pages (/hotels/[city])
  const destinations = await queryDb<{ slug: string; updated_at: string }>(
    "SELECT slug, updated_at FROM destinations WHERE is_active = TRUE AND is_indexed = TRUE"
  );
  for (const d of destinations) {
    entries.push({
      url: `${SITE_URL}/hotels/${d.slug}`,
      lastModified: new Date(d.updated_at),
      changeFrequency: "daily",
      priority: 0.9,
    });
  }

  // 3. Property pages (/hotel/[city]/[slug])
  const hotels = await queryDb<{ city_slug: string; slug: string; updated_at: string }>(
    "SELECT city_slug, slug, updated_at FROM hotels WHERE is_active = TRUE AND is_indexed = TRUE"
  );
  for (const h of hotels) {
    entries.push({
      url: `${SITE_URL}/hotel/${h.city_slug}/${h.slug}`,
      lastModified: new Date(h.updated_at),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  // 4. Published & scheduled-due blog posts (/blog/[slug])
  const blogs = await queryDb<{ slug: string; updated_at: string }>(
    `SELECT slug, updated_at FROM blog_posts
     WHERE is_indexed = TRUE
       AND (status = 'published' OR (status = 'scheduled' AND scheduled_at <= NOW()))`
  );
  for (const b of blogs) {
    entries.push({
      url: `${SITE_URL}/blog/${b.slug}`,
      lastModified: new Date(b.updated_at),
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }

  return entries;
}
