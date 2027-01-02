import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

function getToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
    .toISOString()
    .slice(0, 10);
}

/** Today as YYYY-MM-DD. Pages are built ahead of time, so it is null until the page opens
    in a browser, which knows the date. */
export function useToday() {
  return useSyncExternalStore(neverChanges, getToday, () => null);
}
