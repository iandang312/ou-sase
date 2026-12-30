import Image from "next/image";
import type { CSSProperties } from "react";
import { LogoGrid } from "@/components/logo-grid";
import { Ribbon } from "@/components/ribbon";
import { companies } from "@/lib/companies";
import { mainPolaroid, polaroids, type Polaroid } from "@/lib/scrapbook";
import styles from "./scrapbook.module.css";

/** Five overlapping polaroids and a ribbon with the name, then the mission statement
    and where members have been placed, on a pixel art background that runs on below. */
export function Scrapbook() {
  return (
    <section className={styles.section}>
      <div aria-hidden className={styles.waves} />
      <div className={styles.spread}>
        {polaroids.map((polaroid) => (
          <Card key={polaroid.caption} polaroid={polaroid} />
        ))}
        <Card polaroid={mainPolaroid} main />
        <Ribbon />
      </div>
      <div className={styles.below}>
        <div className={styles.about}>
          <p className={styles.mission}>
            Our mission is to build a welcoming community for our students and
            help them reach their highest academic and professional potential.
          </p>
          <div className={styles.placements}>
            <p className={styles.placed}>
              SASE has helped send our members to places like:
            </p>
            <LogoGrid logos={companies} />
          </div>
        </div>
        <div aria-hidden className={styles.mascot} />
      </div>
    </section>
  );
}

function Card({
  polaroid,
  main = false,
}: {
  polaroid: Polaroid;
  main?: boolean;
}) {
  const { src, alt, date, caption, desktop, phone } = polaroid;
  const spot = {
    "--left": `${desktop.left}%`,
    "--top": `${desktop.top}%`,
    "--width": `${desktop.width}%`,
    "--tilt": `${desktop.tilt}deg`,
    "--phone-left": `${phone.left}%`,
    "--phone-top": `${phone.top}%`,
    "--phone-width": `${phone.width}%`,
    "--phone-tilt": `${phone.tilt}deg`,
  } as CSSProperties;

  return (
    <figure
      style={spot}
      className={`${styles.polaroid} ${main ? styles.main : ""}`}
    >
      <div className={styles.picture}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={`(max-width: 767px) ${phone.width}vw, ${desktop.width}vw`}
          preload={main}
          className="object-cover"
        />
      </div>
      <figcaption className={styles.notes}>
        <span>{date}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}
