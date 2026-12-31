import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/sase-logo-header.png";

// Without an href, an item is a placeholder button. Add one once its page exists.
const items = [
  { label: "About" },
  { label: "Members", href: "/members" },
  { label: "Sponsor" },
];

/** A strip of polaroid card across the top of the screen. */
export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 bg-surface shadow-nav">
      <nav
        aria-label="Main"
        className="page-width flex h-14 items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr]"
      >
        <div className="relative aspect-[2014/615] h-6 min-[390px]:h-8 sm:h-9">
          <Image src={logo} alt="OU SASE" fill sizes="7.5rem" loading="eager" />
        </div>
        <div className="flex gap-2.5 min-[390px]:gap-4 sm:gap-10">
          {items.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
        </div>
        <div className="flex justify-end">
          <NavItem label="Login" />
        </div>
      </nav>
    </header>
  );
}

function NavItem({ label, href }: { label: string; href?: string }) {
  const className =
    "cursor-pointer py-3 font-mono text-label whitespace-nowrap uppercase transition-colors hover:text-link";

  return href ? (
    <Link href={href} className={className}>
      {label}
    </Link>
  ) : (
    <button type="button" className={className}>
      {label}
    </button>
  );
}
