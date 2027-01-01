"use client";

import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/sase-logo-header.png";

// Placeholders: swap these buttons for <Link>s once the pages exist.
const items = ["Sponsor", "Exec", "Members", "Jobs"];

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
            <NavButton key={item} label={item} />
          ))}
        </div>
        <div className="flex justify-end">
          <NavButton label="Login" />
        </div>
      </nav>
    </header>
  );
}

function NavButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="cursor-pointer py-3 font-mono text-label whitespace-nowrap uppercase transition-colors hover:text-link"
    >
      {label}
    </button>
  );
}
