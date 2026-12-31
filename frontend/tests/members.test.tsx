import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import Members from "@/app/members/page";
import { MemberDirectory } from "@/components/member-directory";
import type { Member } from "@/lib/members";

const members: Member[] = [
  { name: "Zoe", major: "Finance", grade: "Junior", linkedin: "https://z.com" },
  { name: "Abe", major: "Biology", grade: "Junior", resume: "https://a.com" },
  { name: "Max", major: "Biology", grade: "Senior" },
];

const names = () =>
  screen
    .queryAllByRole("listitem")
    .map((card) => card.textContent!.slice(0, 3));
const choose = (filter: string, value: string) =>
  fireEvent.change(screen.getByRole("combobox", { name: filter }), {
    target: { value },
  });

it("has the navbar and the footer of the home page", () => {
  render(<Members />);
  expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
});

describe("the directory", () => {
  beforeEach(() => {
    render(<MemberDirectory members={members} />);
  });

  it("shows everyone in the order given", () => {
    expect(names()).toEqual(["Zoe", "Abe", "Max"]);
  });

  it("puts everything about a member on their polaroid", () => {
    const [zoe] = screen.getAllByRole("listitem");
    expect(zoe).toHaveTextContent("Zoe");
    expect(zoe).toHaveTextContent("Finance");
    expect(zoe).toHaveTextContent("Junior");
  });

  it("links to a LinkedIn or a resume, for those who have one", () => {
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://z.com",
      "https://a.com",
    ]);
    expect(links[0]).toHaveAccessibleName("Zoe on LinkedIn");
    expect(links[1]).toHaveAccessibleName("Resume of Abe");
  });

  it("keeps the filters out of the heading", () => {
    choose("Grade", "Junior");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /^Meet our members$/,
    );
  });

  it("filters by grade and major together", () => {
    choose("Grade", "Junior");
    expect(names()).toEqual(["Zoe", "Abe"]);
    expect(screen.getByRole("status")).toHaveTextContent("2 people");
    choose("Major", "Biology");
    expect(names()).toEqual(["Abe"]);
    expect(screen.getByRole("status")).toHaveTextContent("1 person");
    choose("Grade", "");
    expect(names()).toEqual(["Abe", "Max"]);
  });

  it("offers everyone again when nobody matches", () => {
    choose("Grade", "Senior");
    choose("Major", "Finance");
    expect(names()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Show all members" }));
    expect(names()).toHaveLength(3);
  });
});
