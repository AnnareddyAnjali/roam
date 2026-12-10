import Link from "next/link";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { getSeoPage, buildPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoPage("blog");
  return buildPageMetadata({
    title: seo?.meta_title || "Travel Guides, Hotel Tips & City Blogs | Roam & Rest",
    description:
      seo?.meta_description ||
      "Read city travel guides, workation ideas, and smart hourly hotel tips across India.",
    path: "/blog",
    canonicalUrl: seo?.canonical_url,
    isIndexed: seo?.is_indexed ?? true,
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const [seo, posts] = await Promise.all([
    getSeoPage("blog"),
    category
      ? queryDb<{
          id: number;
          title: string;
          slug: string;
          excerpt: string | null;
          cover_image: string | null;
          cover_alt: string | null;
          category: string | null;
          published_at: string | null;
          created_at: string;
        }>(
          `SELECT id, title, slug, excerpt, cover_image, cover_alt, category, published_at, created_at
           FROM blog_posts
           WHERE (status = 'published' OR (status = 'scheduled' AND scheduled_at <= NOW()))
             AND category = $1
           ORDER BY COALESCE(published_at, created_at) DESC`,
          [category]
        )
      : queryDb<{
          id: number;
          title: string;
          slug: string;
          excerpt: string | null;
          cover_image: string | null;
          cover_alt: string | null;
          category: string | null;
          published_at: string | null;
          created_at: string;
        }>(
          `SELECT id, title, slug, excerpt, cover_image, cover_alt, category, published_at, created_at
           FROM blog_posts
           WHERE status = 'published' OR (status = 'scheduled' AND scheduled_at <= NOW())
           ORDER BY COALESCE(published_at, created_at) DESC`
        ),
  ]);

  const categories = Array.from(
    new Set(posts.map((p) => p.category).filter((c): c is string => Boolean(c)))
  );

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
        ]}
      />

      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold text-primary-600">
          {seo?.h1_title || "Roam & Rest Travel Journal & Stay Guides"}
        </h1>
        <p className="text-slate-600 max-w-2xl">
          {seo?.body_content ||
            "Discover city travel guides, workation tips, and smart stay ideas across India."}
        </p>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href="/blog"
              className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                !category
                  ? "bg-primary-600 text-white"
                  : "bg-white border border-slate-200 text-primary-600"
              }`}
            >
              All Posts
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/blog?category=${encodeURIComponent(cat)}`}
                className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                  category === cat
                    ? "bg-primary-600 text-white"
                    : "bg-white border border-slate-200 text-primary-600"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <p className="text-slate-600">No published blog posts yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-100 flex flex-col"
            >
              <div className="relative h-48 w-full">
                <OptimizedImage
                  src={
                    post.cover_image ||
                    "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&q=80"
                  }
                  alt={post.cover_alt || post.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold uppercase text-accent-600">
                    {post.category || "Travel Guides"}
                  </span>
                  <h2 className="font-bold text-lg text-primary-600 line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-3">{post.excerpt}</p>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(post.published_at || post.created_at).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
