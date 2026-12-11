import Link from "next/link";

const POLICY_LINKS = [
  { key: "faq", label: "General FAQs", href: "/faq" },
  { key: "terms", label: "Terms & Conditions", href: "/terms-and-conditions" },
  { key: "privacy", label: "Privacy Policy", href: "/privacy-policy" },
  { key: "cancellation", label: "Cancellation Policy", href: "/cancellation-policy" },
  { key: "refund", label: "Refund Policy", href: "/refund-policy" },
];

export function PolicyNavPills({ active }: { active: string }) {
  return (
    <div className="flex flex-wrap justify-center gap-2 mb-8">
      {POLICY_LINKS.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all border ${
            active === item.key
              ? "bg-primary-600 text-white border-primary-600 shadow"
              : "bg-white text-slate-600 border-slate-200 hover:border-primary-500 hover:text-primary-600"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
