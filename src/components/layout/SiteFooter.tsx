import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-dark text-slate-300 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-5 gap-8 text-sm">
        <div className="space-y-3">
          <h3 className="text-white font-bold text-lg">Roam &amp; Rest</h3>
          <p className="text-slate-400 leading-relaxed">
            Premium hotel booking experience for hourly and daily stays. Flexible, affordable, and verified across India.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="text-white font-semibold">Top Cities</h4>
          <ul className="space-y-1.5">
            <li><Link href="/hotels/bengaluru" className="hover:text-accent-500 transition-colors">Hotels in Bengaluru</Link></li>
            <li><Link href="/hotels/mumbai" className="hover:text-accent-500 transition-colors">Hotels in Mumbai</Link></li>
            <li><Link href="/hotels/hyderabad" className="hover:text-accent-500 transition-colors">Hotels in Hyderabad</Link></li>
            <li><Link href="/hotels/chennai" className="hover:text-accent-500 transition-colors">Hotels in Chennai</Link></li>
            <li><Link href="/hotels/goa" className="hover:text-accent-500 transition-colors">Hotels in Goa</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-white font-semibold">For Partners</h4>
          <ul className="space-y-1.5">
            <li><Link href="/list-your-property" className="hover:text-accent-500 transition-colors">List Your Property</Link></li>
            <li><Link href="/vendor/login" className="hover:text-accent-500 transition-colors">Vendor / Desk Login</Link></li>
            <li><Link href="/experiences" className="hover:text-accent-500 transition-colors">Curated Experiences</Link></li>
            <li><Link href="/blog" className="hover:text-accent-500 transition-colors">Travel Blog</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-white font-semibold">Support &amp; Legal</h4>
          <ul className="space-y-1.5">
            <li><Link href="/contact-us" className="hover:text-accent-500 transition-colors">Contact Us</Link></li>
            <li><Link href="/faq" className="hover:text-accent-500 transition-colors">Help &amp; FAQs</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-accent-500 transition-colors">Terms &amp; Conditions</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-accent-500 transition-colors">Privacy Policy</Link></li>
            <li><Link href="/cancellation-policy" className="hover:text-accent-500 transition-colors">Cancellation Policy</Link></li>
            <li><Link href="/refund-policy" className="hover:text-accent-500 transition-colors">Refund Policy</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-white font-semibold">Portals &amp; SEO</h4>
          <ul className="space-y-1.5">
            <li><Link href="/login" className="hover:text-accent-500 transition-colors">Customer Sign In</Link></li>
            <li><Link href="/dashboard" className="hover:text-accent-500 transition-colors">My Bookings</Link></li>
            <li><Link href="/admin" className="hover:text-accent-500 transition-colors">Admin &amp; SEO Portal</Link></li>
            <li><Link href="/sitemap.xml" className="hover:text-accent-500 transition-colors">XML Sitemap</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Roam &amp; Rest Web Application. All rights reserved.
      </div>
    </footer>
  );
}
