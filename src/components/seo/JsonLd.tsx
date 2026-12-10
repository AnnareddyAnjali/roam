import React from "react";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationSchema({
  name = SITE_NAME,
  phone = "+91 98765 43210",
  email = "hello@roamandrest.in",
}: {
  name?: string;
  phone?: string;
  email?: string;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        name,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: phone,
          email,
          contactType: "customer service",
          areaServed: "IN",
        },
      }}
    />
  );
}

export function WebSiteSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/hotels?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      }}
    />
  );
}

export function BreadcrumbSchema({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
        })),
      }}
    />
  );
}

export function HotelSchema({
  name,
  description,
  address,
  city,
  url,
  images,
  priceRange,
  rating,
  reviewCount,
  amenities,
  reviews,
}: {
  name: string;
  description: string;
  address: string;
  city: string;
  url: string;
  images: string[];
  priceRange?: string;
  rating?: number;
  reviewCount?: number;
  amenities?: string[];
  reviews?: Array<{ author: string; rating: number; comment: string; date?: string }>;
}) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["Hotel", "LodgingBusiness"],
    name,
    description,
    url: url.startsWith("http") ? url : `${SITE_URL}${url}`,
    image: images,
    priceRange: priceRange || "₹999 - ₹4,999",
    address: {
      "@type": "PostalAddress",
      streetAddress: address,
      addressLocality: city,
      addressCountry: "IN",
    },
    ...(amenities && amenities.length > 0
      ? {
          amenityFeature: amenities.map((a) => ({
            "@type": "LocationFeatureSpecification",
            name: a,
            value: true,
          })),
        }
      : {}),
  };

  if (rating && reviewCount && reviewCount > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(rating).toFixed(1),
      reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (reviews && reviews.length > 0) {
    schema.review = reviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
      },
      reviewBody: r.comment,
      ...(r.date ? { datePublished: r.date } : {}),
    }));
  }

  return <JsonLd data={schema} />;
}

export function BlogPostingSchema({
  title,
  description,
  url,
  image,
  authorName,
  publishedAt,
  updatedAt,
}: {
  title: string;
  description: string;
  url: string;
  image?: string | null;
  authorName: string;
  publishedAt: string;
  updatedAt?: string;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: title,
        description,
        url: url.startsWith("http") ? url : `${SITE_URL}${url}`,
        ...(image ? { image: [image] } : {}),
        author: {
          "@type": "Person",
          name: authorName,
        },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
        datePublished: publishedAt,
        dateModified: updatedAt || publishedAt,
      }}
    />
  );
}
