import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { BlogPostingSchema, BreadcrumbSchema } from "@/components/seo/JsonLd";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

export const dynamic = "force-dynamic";

interface BlogRow {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  h1_title: string | null;
  cover_image: string | null;
  cover_alt: string | null;
  category: string | null;
  tags: string[];
  internal_links: Array<{ label: string; url: string }>;
  related_blog_ids: number[];
  published_at: string | null;
  created_at: string;
  updated_at: string;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  is_indexed: boolean;
  author_name: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rows = await queryDb<BlogRow>(
    `SELECT * FROM blog_posts
     WHERE slug = $1 AND (status = 'published' OR (status = 'scheduled' AND scheduled_at <= NOW()))
     LIMIT 1`,
    [slug]
  );
  const post = rows[0];
  if (!post) {
    return buildPageMetadata({
      title: "Article Not Found | Roam & Rest",
      description: "Travel guides and hotel tips.",
      path: `/blog/${slug}`,
      isIndexed: false,
    });
  }

  return buildPageMetadata({
    title: post.meta_title || `${post.title} | Roam & Rest Blog`,
    description: post.meta_description || post.excerpt || post.title,
    path: `/blog/${post.slug}`,
    canonicalUrl: post.canonical_url,
    isIndexed: post.is_indexed,
    ogImage: post.cover_image,
    type: "article",
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rows = await queryDb<BlogRow>(
    `SELECT * FROM blog_posts
     WHERE slug = $1 AND (status = 'published' OR (status = 'scheduled' AND scheduled_at <= NOW()))
     LIMIT 1`,
    [slug]
  );
  const post = rows[0];
  if (!post) notFound();

  const related = await queryDb<{ id: number; title: string; slug: string; category: string | null }>(
    `SELECT id, title, slug, category FROM blog_posts
     WHERE id != $1 AND (status = 'published' OR (status = 'scheduled' AND scheduled_at <= NOW()))
     ORDER BY COALESCE(published_at, created_at) DESC LIMIT 3`,
    [post.id]
  );

  const tags = Array.isArray(post.tags) ? post.tags : [];
  const internalLinks = Array.isArray(post.internal_links) ? post.internal_links : [];
  const publishedIso = new Date(post.published_at || post.created_at).toISOString();
  const isHtml = /<[a-z][\s\S]*>/i.test(post.content);

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: post.title, url: `/blog/${post.slug}` },
        ]}
      />
      <BlogPostingSchema
        title={post.title}
        description={post.meta_description || post.excerpt || post.title}
        url={`/blog/${post.slug}`}
        image={post.cover_image}
        authorName={post.author_name}
        publishedAt={publishedIso}
        updatedAt={new Date(post.updated_at).toISOString()}
      />

      <article className="space-y-6">
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent-600">
            {post.category || "Travel Guides"}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-primary-600 leading-tight">
            {post.h1_title || post.title}
          </h1>
          <p className="text-sm text-slate-500">
            By {post.author_name} ·{" "}
            {new Date(publishedIso).toLocaleDateString("en-IN", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {post.cover_image && (
          <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden">
            <OptimizedImage
              src={post.cover_image}
              alt={post.cover_alt || post.title}
              fill
              priority
              className="object-cover"
            />
          </div>
        )}

        {isHtml ? (
          <div
            className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-4 text-slate-700 leading-relaxed prose prose-slate max-w-none [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-accent-600 [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        ) : (
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 space-y-4 text-slate-700 leading-relaxed whitespace-pre-line">
            {post.content}
          </div>
        )}

        {internalLinks.length > 0 && (
          <section className="bg-primary-50 rounded-2xl p-5 space-y-2 border border-primary-100">
            <h2 className="text-base font-bold text-primary-600">Recommended Stays &amp; Links</h2>
            <div className="flex flex-wrap gap-3">
              {internalLinks.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.url}
                  className="text-sm font-semibold text-accent-600 hover:underline"
                >
                  → {link.label}
                </Link>
              ))}
            </div>
          </section>
        )}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-slate-200 text-slate-700 px-3 py-1 rounded-full font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="pt-6 border-t border-slate-200 space-y-4">
          <h2 className="text-xl font-bold text-primary-600">Related Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/blog/${r.slug}`}
                className="bg-white p-4 rounded-xl border border-slate-200 hover:border-accent-500 transition-colors"
              >
                <span className="text-xs font-semibold text-accent-600 uppercase">
                  {r.category || "Guide"}
                </span>
                <h3 className="font-bold text-primary-600 mt-1 line-clamp-2">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
