import type { MetadataRoute } from "next";
import { SITE_URL, getSiteSettings } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const extraLines = (settings.robots_txt_extra || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const disallowPaths = ["/admin", "/api/"];
  for (const line of extraLines) {
    if (line.toLowerCase().startsWith("disallow:")) {
      const val = line.split(":").slice(1).join(":").trim();
      if (val && !disallowPaths.includes(val)) {
        disallowPaths.push(val);
      }
    }
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowPaths,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
