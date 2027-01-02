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
    expect(
      screen.getByRole("heading", { name: "@ the University of Oklahoma" }),
    ).toBeInTheDocument();
  });

  it("states the mission", () => {
    expect(screen.getByText(/^Our mission is to/)).toBeInTheDocument();
  });

  it("shows where members have been placed", () => {
    const logos = within(screen.getAllByRole("list")[0]).getAllByRole("img");
    expect(logos.map((logo) => logo.getAttribute("alt"))).toEqual(
      companies.slice(0, 5).map((company) => company.alt),
    );
  });

  it("invites people to the events on the calendar", () => {
    expect(
      screen.getByRole("heading", { name: /^Interested in joining\?/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("has a navbar with the logo linking home, the page links and the placeholder buttons", () => {
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(
      within(nav).getByRole("link", { name: "OU SASE home" }),
    ).toHaveAttribute("href", "/");
    expect(within(nav).getByRole("link", { name: "Sponsor" })).toHaveAttribute(
      "href",
      "/sponsor",
    );
    expect(within(nav).getByRole("link", { name: "Jobs" })).toHaveAttribute(
      "href",
      "/jobs",
    );
    const buttons = within(nav)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(buttons).toEqual(["Exec", "Members", "Login"]);
  });

  it("has a footer with the logo, address, email and social media links", () => {
    const footer = within(screen.getByRole("contentinfo"));
    expect(
      footer.getByAltText("Society of Asian Scientists and Engineers"),
    ).toBeInTheDocument();
    expect(
      footer.getByRole("navigation", { name: "Social media" }),
    ).toHaveTextContent("DiscordInstagramLinkedIn");
    expect(footer.getByText(/^660 Parrington Oval/)).toBeInTheDocument();
    expect(
      footer.getByRole("link", { name: "ou@saseconnect.org" }),
    ).toHaveAttribute("href", "mailto:ou@saseconnect.org");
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
