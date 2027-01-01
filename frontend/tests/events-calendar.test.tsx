import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EventsCalendar } from "@/components/events-calendar";
import { events } from "@/lib/events";

const social = {
  date: "2026-12-30",
  title: "Winter social",
  time: "7 PM",
  place: "Student lounge",
};
const games = {
  date: "2027-01-08",
  title: "Game night",
  time: "6 PM",
  place: "Memorial Union",
};

// Both views are on the page, and the CSS shows one of them.
const month = () => screen.getByRole("table");
const week = () => screen.getByRole("list");
const cells = () => within(month()).getAllByRole("cell");
const days = () => within(week()).getAllByRole("listitem");
const dayOf = (view: HTMLElement, date: string) =>
  view.querySelector(`time[datetime="${date}"]`)!.closest("td, li");
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 30, 23, 30) });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the month", () => {
  beforeEach(() => {
    render(<EventsCalendar events={[games, social]} />);
  });

  it("opens on this month, with today marked", () => {
    expect(month()).toHaveAccessibleName("December 2026");
    const marked = cells().filter((day) => day.hasAttribute("aria-current"));
    expect(marked).toEqual([dayOf(month(), "2026-12-30")]);
  });

  it("puts everything about an event on its day", () => {
    const day = dayOf(month(), social.date);
    expect(day).toHaveTextContent(social.title);
    expect(day).toHaveTextContent(social.time);
    expect(day).toHaveTextContent(social.place);
    expect(dayOf(month(), "2026-12-29")).toHaveTextContent(/^29$/);
  });

  it("moves between months and across years, always with six weeks", () => {
    expect(cells()).toHaveLength(6 * 7);
    expect(cells()[0]).toBe(dayOf(month(), "2026-11-29"));
    click("Next month");
    expect(month()).toHaveAccessibleName("January 2027");
    expect(cells()).toHaveLength(6 * 7);
    click("Previous month");
    click("Previous month");
    expect(month()).toHaveAccessibleName("November 2026");
    expect(cells()).toHaveLength(6 * 7);
  });
});

describe("the week", () => {
  it("opens on the week of the next event", () => {
    const past = { ...social, date: "2026-12-29" };
    render(<EventsCalendar events={[games, past]} />);
    expect(screen.getByText("Jan 3 – 9")).toBeInTheDocument();
    expect(days()).toHaveLength(7);
    expect(dayOf(week(), games.date)).toHaveTextContent(games.title);
  });

  it("counts an event today as the next one", () => {
    render(<EventsCalendar events={[games, social]} />);
    expect(screen.getByText("Dec 27 – Jan 2")).toBeInTheDocument();
    expect(dayOf(week(), social.date)).toHaveAttribute("aria-current", "date");
  });

  it("opens on this week when nothing is coming up", () => {
    render(<EventsCalendar events={[]} />);
    expect(screen.getByText("Dec 27 – Jan 2")).toBeInTheDocument();
  });

  it("moves between weeks", () => {
    render(<EventsCalendar events={[]} />);
    click("Next week");
    expect(screen.getByText("Jan 3 – 9")).toBeInTheDocument();
    click("Previous week");
    click("Previous week");
    expect(screen.getByText("Dec 20 – 26")).toBeInTheDocument();
  });
});

it("has a real date for every event in lib/events.ts", () => {
  const isReal = (date: string) =>
    !Number.isNaN(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date;
  expect(events.filter((event) => !isReal(event.date))).toEqual([]);
});
