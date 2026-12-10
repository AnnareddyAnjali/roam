import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg text-center space-y-5">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent-600">
          404 — Page Not Found
        </p>
        <h1 className="text-4xl font-bold text-primary-600">
          We couldn&apos;t find that stay or page
        </h1>
        <p className="text-slate-600">
          The URL you followed may have moved or expired. Explore our verified hourly and overnight hotels across India instead.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="bg-primary-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/hotels"
            className="bg-accent-500 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-accent-600 transition-colors"
          >
            Browse Hotels
          </Link>
          <Link
            href="/blog"
            className="border border-slate-300 text-primary-600 px-6 py-2.5 rounded-lg font-semibold hover:bg-slate-100 transition-colors"
          >
            Read Travel Blog
          </Link>
        </div>
      </div>
    </main>
  );
}
