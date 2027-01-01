import { useState, useSyncExternalStore } from "react";

const reducedMotion = "(prefers-reduced-motion: reduce)";

function watchReducedMotion(onChange: () => void) {
  const query = matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** For something that moves by itself and has a pause button. It starts paused for
    people who prefer reduced motion. */
export function usePlayback() {
  const startsPaused = useSyncExternalStore(
    watchReducedMotion,
    () => matchMedia(reducedMotion).matches,
    () => false,
  );
  const [choice, setChoice] = useState<"play" | "pause">();
  const playing = choice ? choice === "play" : !startsPaused;

  return {
    playing,
    toggle: () => setChoice(playing ? "pause" : "play"),
  };
}
