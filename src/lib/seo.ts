import type { Metadata } from "next";
import { queryDb } from "@/lib/db";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://roamandrest.in").replace(/\/$/, "");
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Roam & Rest";

export interface SeoPageRecord {
  id: number;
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
  og_image: string | null;
  og_image_alt: string | null;
  is_indexed: boolean;
  include_in_sitemap: boolean;
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  try {
    const rows = await queryDb<{ key: string; value: string }>(
      "SELECT key, value FROM site_settings"
    );
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }
    return map;
  } catch {
    return {};
  }
}

export async function getSeoPage(pageKey: string): Promise<SeoPageRecord | null> {
  try {
    const rows = await queryDb<SeoPageRecord>(
      "SELECT * FROM seo_pages WHERE page_key = $1 LIMIT 1",
      [pageKey]
    );
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export function buildCanonicalUrl(path: string, customCanonical?: string | null): string {
  if (customCanonical && customCanonical.trim().length > 0) {
    return customCanonical.startsWith("http")
      ? customCanonical
      : `${SITE_URL}${customCanonical.startsWith("/") ? "" : "/"}${customCanonical}`;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}

export function buildPageMetadata(options: {
  title: string;
  description: string;
  path: string;
  canonicalUrl?: string | null;
  isIndexed?: boolean;
  ogImage?: string | null;
  type?: "website" | "article";
}): Metadata {
  const canonical = buildCanonicalUrl(options.path, options.canonicalUrl);
  const indexed = options.isIndexed !== false;

  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical,
    },
    robots: indexed
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false },
    openGraph: {
      title: options.title,
      description: options.description,
      url: canonical,
      siteName: SITE_NAME,
      type: options.type || "website",
      ...(options.ogImage ? { images: [{ url: options.ogImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      ...(options.ogImage ? { images: [options.ogImage] } : {}),
    },
  };
}
