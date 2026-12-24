import Link from "next/link";
import { categoryPath } from "@/lib/site";

/** The row of section names under the masthead. `current` is the open section, if any. */
export default function SectionNav({ categories, current, children }: { categories: string[]; current?: string; children?: React.ReactNode }) {
  const item = (href: string, label: string, active: boolean) => (
    <li key={href}>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`kicker text-base pb-0.5 border-b-2 ${active ? "border-tobacco text-walnut" : "border-transparent hover:text-walnut"}`}
      >
        {label}
      </Link>
    </li>
  );
  return (
    <nav className="flex flex-col md:flex-row gap-4 md:items-center justify-between py-5 border-b border-rule" aria-label="Sections">
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {item("/", "All stories", !current)}
        {categories.map((c) => item(categoryPath(c), c, current === c))}
      </ul>
      {children}
    </nav>
  );
}
