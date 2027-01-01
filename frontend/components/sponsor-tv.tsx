"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import type { Logo } from "@/components/logo-grid";
import { bounce, type Box } from "@/lib/bounce";
import { usePlayback } from "@/lib/use-playback";
import styles from "./sponsor-tv.module.css";

const secondsAcross = 7; // How long it takes to move as far as the screen is wide.
// How steep the diagonals are. Logos are wide, so the steeper they move, the more they get
// stuck between each other and twitch.
const slope = 0.6;

/** A pixel art TV, with logos that bounce around its screen like the DVD screensaver.
    Until they start moving, they stand in neat rows. */
export function SponsorTv({ logos }: { logos: Logo[] }) {
  const { playing, toggle } = usePlayback();
  const screen = useRef<HTMLUListElement>(null);
  const boxes = useRef<Box[]>([]); // Kept while paused.

  useEffect(() => {
    const list = screen.current;
    if (!playing || !list) return;
    let last: number | undefined;
    let frame = requestAnimationFrame(function move(now) {
      // After a long gap, such as a hidden tab, go on from the same spot.
      const seconds = Math.min(now - (last ?? now), 50) / 1000;
      last = now;
      moveLogos(list, boxes.current, seconds / secondsAcross);
      frame = requestAnimationFrame(move);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return (
    <div className={styles.tv}>
      <div aria-hidden className={styles.set} />
      <ul ref={screen} aria-label="Our sponsors" className={styles.screen}>
        {logos.map(({ src, alt }) => (
          <li
            key={alt}
            style={{ "--ratio": `${src.width / src.height}` } as CSSProperties}
            className={styles.logo}
          >
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 767px) 26vw, 12rem"
              loading="eager"
            />
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-label={playing ? "Pause logos" : "Play logos"}
        onClick={toggle}
        className={styles.button}
      >
        <svg aria-hidden viewBox="0 0 7 7" shapeRendering="crispEdges">
          <path fill="#1d181a" d="M1 0h5v1h1v5h-1v1h-5v-1h-1v-5h1z" />
          <path fill="#857a7f" d="M1 1h5v5h-5z" />
          <path fill="#5f5559" d="M2 2h4v4h-4z" />
          <path
            fill="currentColor"
            d={
              playing
                ? "M2 2h1v3h-1zM4 2h1v3h-1z"
                : "M2 2h1v3h-1zM3 2.5h1v2h-1zM4 3h1v1h-1z"
            }
          />
        </svg>
      </button>
    </div>
  );
}

/** Everything is measured in screen widths, so the size of the TV makes no difference. */
function moveLogos(list: HTMLElement, boxes: Box[], distance: number) {
  const { left, top, width, height } = list.getBoundingClientRect();
  if (!width) return;
  const items = [...list.children] as HTMLElement[];

  items.forEach((item, i) => {
    const spot = item.getBoundingClientRect();
    // They start from their places in the rows, in all four directions.
    boxes[i] ??= {
      x: (spot.left - left) / width,
      y: (spot.top - top) / width,
      width: 0,
      height: 0,
      right: i % 2 ? 1 : -1,
      down: i % 4 < 2 ? 1 : -1,
    };
    boxes[i].width = spot.width / width;
    boxes[i].height = spot.height / width;
  });

  bounce(
    boxes,
    { width: 1, height: height / width },
    { x: distance, y: distance * slope },
  );

  items.forEach((item, i) => {
    item.style.position = "absolute";
    item.style.inset = "0 auto auto 0";
    item.style.translate = `${boxes[i].x * 100}cqw ${boxes[i].y * 100}cqw`;
  });
}
