"use client";

import Image, { type StaticImageData } from "next/image";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import styles from "./logo-grid.module.css";

export type Logo = { src: StaticImageData; alt: string };

const frames = 5; // As many as in the drawing of the film.
const swapEvery = 1400; // Milliseconds. The fade itself is in the CSS.

const reducedMotion = "(prefers-reduced-motion: reduce)";

function watchReducedMotion(onChange: () => void) {
  const query = matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** A strip of film with five frames that swap one logo at a time, left to right. The film
    itself stays still. Needs at least 8 logos. */
export function LogoGrid({ logos }: { logos: Logo[] }) {
  // Logos are numbered in an endless loop through the list. Five are
  // showing, starting with number `step`. The one after them is up next, and one more
  // loads early.
  const [step, setStep] = useState(0);
  const [fading, setFading] = useState(false);
  const loaded = useRef(new Set<number>());

  const startsPaused = useSyncExternalStore(
    watchReducedMotion,
    () => matchMedia(reducedMotion).matches,
    () => false,
  );
  const [choice, setChoice] = useState<"play" | "pause">();
  const playing = choice ? choice === "play" : !startsPaused;

  // If the next logo is still loading, wait for the next beat.
  const swap = useEffectEvent(() => {
    if (loaded.current.has(step + frames)) setFading(true);
  });

  useEffect(() => {
    if (!playing) return;
    let timer: ReturnType<typeof setInterval>;
    const runWhileVisible = () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(() => swap(), swapEvery);
    };
    runWhileVisible();
    document.addEventListener("visibilitychange", runWhileVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", runWhileVisible);
    };
  }, [playing]);

  // The old logo goes away only now, once the new one has faded in.
  function finishSwap() {
    loaded.current.delete(step);
    setStep(step + 1);
    setFading(false);
  }

  function renderLogo(number: number) {
    const { src, alt } = logos[number % logos.length];
    const showing = number < step + frames;
    const arriving = fading && number === step + frames;
    const leaving = fading && number === step;
    const markLoaded = () => loaded.current.add(number);

    return (
      <Image
        key={number}
        src={src}
        alt={alt}
        aria-hidden={!showing}
        fill
        sizes="(max-width: 767px) 15vw, 11vw"
        loading="eager"
        className={`${styles.logo} ${arriving ? styles.arriving : ""} ${leaving ? styles.leaving : ""} ${showing || arriving ? "" : styles.waiting}`}
        onLoad={markLoaded}
        onError={markLoaded}
        onAnimationEnd={arriving ? finishSwap : undefined}
      />
    );
  }

  const numbers = Array.from({ length: frames + 2 }, (_, i) => step + i);

  return (
    <div className={styles.film}>
      <ul className={styles.grid}>
        {Array.from({ length: frames }, (_, tile) => (
          <li key={tile} className={styles.tile}>
            {numbers
              .filter((number) => number % frames === tile)
              .map(renderLogo)}
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-label={playing ? "Pause logos" : "Play logos"}
        onClick={() => setChoice(playing ? "pause" : "play")}
        className={styles.toggle}
      >
        <svg aria-hidden viewBox="0 0 8 8" shapeRendering="crispEdges">
          <path d={playing ? "M1 0h2v8h-2zM5 0h2v8h-2z" : "M1 0v8l6-4z"} />
        </svg>
      </button>
    </div>
  );
}
