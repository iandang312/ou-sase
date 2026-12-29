// Placeholders: swap these buttons for <Link>s once the pages exist.
const items = ["About", "Members", "Sponsor"];

/** A strip of polaroid card across the top of the screen. */
export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 bg-surface shadow-nav">
      <nav
        aria-label="Main"
        className="page-width flex h-14 items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr]"
      >
        <span className="font-serif text-xl whitespace-nowrap sm:text-2xl">
          OU SASE
        </span>
        <div className="flex gap-2.5 min-[390px]:gap-4 sm:gap-10">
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
