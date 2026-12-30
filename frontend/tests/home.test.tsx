import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import Home from "@/app/page";
import { companies } from "@/lib/companies";
import { mainPolaroid, polaroids } from "@/lib/scrapbook";

describe("Home", () => {
  beforeEach(() => {
    render(<Home />);
  });

  it("names the organization on the ribbons", () => {
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Society of Asian Scientists and Engineers",
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "@ the University of Oklahoma",
    );
  });

  it("states the mission", () => {
    expect(screen.getByText(/^Our mission is to/)).toBeInTheDocument();
  });

  it("shows where members have been placed", () => {
    const logos = within(screen.getByRole("list")).getAllByRole("img");
    expect(logos.map((logo) => logo.getAttribute("alt"))).toEqual(
      companies.slice(0, 5).map((company) => company.alt),
    );
  });

  it("has a navbar with the four placeholder buttons", () => {
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toHaveTextContent("OU SASE");
    const buttons = within(nav)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(buttons).toEqual(["About", "Members", "Sponsor", "Login"]);
  });

  it.each([mainPolaroid, ...polaroids])(
    "shows the $caption polaroid with its date",
    ({ alt, date, caption }) => {
      const card = screen.getByAltText(alt).closest("figure");
      expect(card).toHaveTextContent(date);
      expect(card).toHaveTextContent(caption);
    },
  );
});
