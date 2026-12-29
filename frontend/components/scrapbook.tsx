import Image from "next/image";
import type { CSSProperties } from "react";
import { Ribbon } from "@/components/ribbon";
import { mainPolaroid, polaroids, type Polaroid } from "@/lib/scrapbook";
import styles from "./scrapbook.module.css";

/** Five overlapping polaroids and a ribbon with the name, on a pixel art background
    that runs on for two more screens below them. */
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
      <div aria-hidden className={styles.below}>
        <div className={styles.mascot} />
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
