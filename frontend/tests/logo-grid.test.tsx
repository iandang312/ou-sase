import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LogoGrid } from "@/components/logo-grid";
import { companies } from "@/lib/companies";

const tiles = () => screen.getAllByRole("listitem");
const pictures = () => [...document.querySelectorAll("img")];
const arriving = () => pictures().filter((p) => /arriving/.test(p.className));
/** What each tile shows, left to right. */
const showing = () =>
  screen.getAllByRole("img").map((p) => p.getAttribute("alt"));

async function loadPictures() {
  await act(async () => pictures().forEach((p) => fireEvent.load(p)));
}
function wait(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}
/** jsdom runs no animations, and there React listens for the prefixed event name. */
function finishFade() {
  const end = new Event("webkitAnimationEnd", { bubbles: true });
  arriving().forEach((p) => fireEvent(p, end));
}
function setHidden(hidden: boolean) {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  fireEvent(document, new Event("visibilitychange"));
}

describe("LogoGrid", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // next/image warns that the tiles have no size, because jsdom has no layout.
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("has at least 8 logos to loop through, all different", () => {
    expect(companies.length).toBeGreaterThanOrEqual(8);
    expect(new Set(companies.map((c) => c.alt)).size).toBe(companies.length);
  });

  it("swaps one tile at a time, left to right, with no repeats", async () => {
    render(<LogoGrid logos={companies} />);
    const names = companies.map((c) => c.alt);
    expect(showing()).toEqual(names.slice(0, 5));

    for (let swap = 0; swap < 20; swap++) {
      await loadPictures();
      const before = showing();
      wait(1400);

      expect(arriving()).toHaveLength(1);
      const tile = swap % 5;
      expect(tiles()[tile]).toContainElement(arriving()[0]);
      // The old logo stays until the new one has faded in.
      expect(showing()).toEqual(before);
      expect(document.querySelectorAll("[class*=leaving]")).toHaveLength(1);

      finishFade();
      const expected = [...before];
      expected[tile] = names[(swap + 5) % names.length];
      expect(showing()).toEqual(expected);
      expect(new Set(showing()).size).toBe(5);
    }
  });

  it("waits for the next logo to load", async () => {
    render(<LogoGrid logos={companies} />);
    wait(5000);
    expect(arriving()).toHaveLength(0);
    await loadPictures();
    wait(1400);
    expect(arriving()).toHaveLength(1);
  });

  it("pauses and plays with the button", async () => {
    render(<LogoGrid logos={companies} />);
    await loadPictures();
    fireEvent.click(screen.getByRole("button", { name: "Pause logos" }));
    wait(5000);
    expect(arriving()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Play logos" }));
    wait(1400);
    expect(arriving()).toHaveLength(1);
  });

  it("pauses while the tab is hidden", async () => {
    render(<LogoGrid logos={companies} />);
    await loadPictures();
    setHidden(true);
    wait(5000);
    expect(arriving()).toHaveLength(0);
    setHidden(false);
    wait(1400);
    expect(arriving()).toHaveLength(1);
  });

  it("starts paused for people who prefer reduced motion", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        Object.assign(new EventTarget(), {
          matches: true,
          media: query,
        }) as MediaQueryList,
    );
    render(<LogoGrid logos={companies} />);
    await loadPictures();
    wait(5000);
    expect(arriving()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Play logos" }));
    wait(1400);
    expect(arriving()).toHaveLength(1);
  });
});
