"use client";

import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/sase-logo-header.png";

// Without an href, an item is a placeholder button. Add one once its page exists.
const items = [
  { label: "Sponsor", href: "/sponsor" },
  { label: "Exec" },
  { label: "Members" },
  { label: "Jobs", href: "/jobs" },
];

/** A strip of polaroid card across the top of the screen. On phones, the page links
    get a second row. */
export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 bg-surface shadow-nav">
      <nav
        aria-label="Main"
        className="page-width flex flex-wrap items-center justify-between pt-1.5 sm:grid sm:h-14 sm:grid-cols-[1fr_auto_1fr] sm:pt-0"
      >
        {/* Next.js keeps the scroll position here, since the navbar is always in view. */}
        <Link
          href="/"
          onNavigate={() => window.scrollTo(0, 0)}
          className="relative aspect-[2014/615] h-8 justify-self-start sm:h-9"
        >
          <Image
            src={logo}
            alt="OU SASE home"
            fill
            sizes="7.5rem"
            loading="eager"
          />
        </Link>
        <div className="order-last flex w-full justify-between sm:order-none sm:w-auto sm:gap-6 md:gap-10">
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
    <Link
      href={href}
      onNavigate={() => window.scrollTo(0, 0)}
      className={className}
    >
      {label}
    </Link>
  ) : (
    <button type="button" className={className}>
      {label}
    </button>
  );
}
