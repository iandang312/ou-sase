import { existsSync } from "node:fs";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Sponsor from "@/app/sponsor/page";
import { sponsors } from "@/lib/sponsors";

const button = (name: string) => screen.queryByRole("button", { name });

describe("Sponsor", () => {
  beforeEach(() => {
    // next/image warns that the logos have no size, because jsdom has no layout.
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("thanks every sponsor, with their logos on the TV", () => {
    render(<Sponsor />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /thank you/i,
    );
    const logos = within(
      screen.getByRole("list", { name: "Our sponsors" }),
    ).getAllByRole("img");
    expect(logos.map((logo) => logo.getAttribute("alt"))).toEqual(
      sponsors.map((sponsor) => sponsor.alt),
    );
  });

  it("pauses and plays with the button on the TV", () => {
    const stop = vi.spyOn(window, "cancelAnimationFrame");
    render(<Sponsor />);
    fireEvent.click(button("Pause logos")!);
    expect(stop).toHaveBeenCalled();
    fireEvent.click(button("Play logos")!);
    expect(button("Pause logos")).toBeInTheDocument();
  });

  it("starts paused for people who prefer reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        Object.assign(new EventTarget(), {
          matches: true,
          media: query,
        }) as MediaQueryList,
    );
    const start = vi.spyOn(window, "requestAnimationFrame");
    render(<Sponsor />);
    expect(button("Play logos")).toBeInTheDocument();
    expect(start).not.toHaveBeenCalled();
  });

  it("lists the same benefits as the sponsorship packet", () => {
    render(<Sponsor />);
    const benefits = screen.getAllByRole("heading", { level: 3 });
    expect(benefits.map((benefit) => benefit.textContent)).toEqual([
      "Campus Ambassadors",
      "Direct Talent Access",
      "Member Project Program",
    ]);
  });

  it("links companies to the sponsorship packet, which is in the public folder", () => {
    render(<Sponsor />);
    expect(
      screen.getByRole("heading", { name: "Interested in sponsoring?" }),
    ).toBeInTheDocument();
    const href = screen
      .getByRole("link", { name: /sponsorship packet/ })
      .getAttribute("href");
    expect(href).toBe("/sponsorship-packet.pdf");
    expect(existsSync(`public${href}`)).toBe(true);
  });
});
