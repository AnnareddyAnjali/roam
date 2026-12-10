import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { getSiteSettings, SITE_NAME, SITE_URL } from "@/lib/seo";
import { OrganizationSchema, WebSiteSchema } from "@/components/seo/JsonLd";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const gscCode = settings.gsc_verification || process.env.NEXT_PUBLIC_GSC_VERIFICATION;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} | Book Hourly Hotels, Overnight Stays & Resorts Across India`,
      template: `%s`,
    },
    description:
      "Book verified hourly hotels, day-use rooms, overnight stays, and resorts across India at transparent prices.",
    ...(gscCode
      ? {
          verification: {
            google: gscCode,
          },
        }
      : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className={outfit.variable}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-slate-50 text-slate-800">
        {settings.gtm_id && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${settings.gtm_id}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <OrganizationSchema
          name={settings.organization_name || SITE_NAME}
          phone={settings.organization_phone || "+91 98765 43210"}
          email={settings.organization_email || "hello@roamandrest.in"}
        />
        <WebSiteSchema />
        <GoogleAnalytics ga4Id={settings.ga4_id} gtmId={settings.gtm_id} />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
