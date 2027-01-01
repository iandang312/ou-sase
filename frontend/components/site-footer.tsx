import Image from "next/image";

import logo from "@/assets/sase-logo.png";

// Paste each link into its href. Until then, the icon shows but goes nowhere.
const socials = [
  {
    name: "Discord",
    href: "https://discord.gg/7Sgbm2SucD",
    size: [17, 13],
    icon: "M4 0h2v1h5v-1h2v1h2v1h1v3h1v6h-1v1h-1v1h-3v-2h-7v2h-3v-1h-1v-1h-1v-6h1v-3h1v-1h2zM5 5v1h-1v2h1v1h1v-1h1v-2h-1v-1zM11 5v1h-1v2h1v1h1v-1h1v-2h-1v-1z",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/ou.sase/",
    size: [15, 15],
    icon: "M2 0h11v1h1v1h1v11h-1v1h-1v1h-11v-1h-1v-1h-1v-11h1v-1h1zM3 2v1h-1v9h1v1h9v-1h1v-9h-1v-1zM11 3h1v1h-1zM5 4h5v1h1v5h-1v1h-5v-1h-1v-5h1zM6 6v3h3v-3z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/ou-sase/",
    size: [15, 15],
    icon: "M1 0h13v1h1v13h-1v1h-13v-1h-1v-13h1zM2 3v2h2v-2zM2 6v7h2v-7zM6 6v7h2v-5h3v5h2v-6h-1v-1h-3v1h-1v-1z",
  },
];

/** A strip of polaroid card across the bottom of the page, in three parts like the
    navbar. */
export function SiteFooter() {
  return (
    <footer className="bg-surface shadow-footer">
      <div className="page-width flex flex-col items-center gap-5 py-8 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 md:py-7">
        <div className="relative aspect-[1540/1476] h-26">
          <Image
            src={logo}
            alt="Society of Asian Scientists and Engineers"
            fill
            sizes="7rem"
          />
        </div>
        <div className="text-center">
          <p className="font-serif text-2xl leading-tight tracking-[-0.01em] text-balance lg:text-3xl xl:text-4xl">
            Society of Asian Scientists and Engineers
          </p>
          <address className="mt-2 text-sm leading-relaxed not-italic lg:text-base">
            660 Parrington Oval, Norman, OK 73019
            <span aria-hidden className="mx-2.5 hidden lg:inline">
              ·
            </span>
            <a
              href="mailto:ou@saseconnect.org"
              className="mx-auto block w-fit underline underline-offset-4 transition-colors hover:text-link lg:inline"
            >
              ou@saseconnect.org
            </a>
          </address>
        </div>
        <nav
          aria-label="Social media"
          className="flex gap-2 md:-mr-2 md:justify-self-end"
        >
          {socials.map(({ name, href, size: [width, height], icon }) => (
            <a
              key={name}
              href={href || undefined}
              target="_blank"
              rel="noreferrer"
              className="flex size-12 items-center justify-center transition-colors hover:text-link"
            >
              <span className="sr-only">{name}</span>
              <svg
                aria-hidden
                viewBox={`0 0 ${width} ${height}`}
                width={width * 2}
                height={height * 2}
                fill="currentColor"
                shapeRendering="crispEdges"
              >
                <path d={icon} />
              </svg>
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
