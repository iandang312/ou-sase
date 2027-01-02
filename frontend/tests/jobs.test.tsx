import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Jobs from "@/app/jobs/page";
import { JobFolder } from "@/components/job-folder";
import { jobs, type Job } from "@/lib/jobs";

const job = (role: string, posted: string, kind?: Job["kind"]): Job => ({
  company: "Boeing",
  role,
  location: "Tulsa, OK",
  url: `https://example.com/${role}`,
  posted,
  kind,
});

const tab = (name: RegExp) => screen.getByRole("tab", { name });
const button = (name: string) => screen.queryByRole("button", { name });
const rows = () => within(screen.getByRole("tabpanel")).getAllByRole("row");
const roles = () =>
  rows()
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[1].textContent);

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 0, 10, 23, 30) });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the folder", () => {
  const few = [
    job("Tutor", "2027-01-07"),
    job("Intern", "2027-01-10", "internship"),
    job("Graduate", "2026-12-31", "new grad"),
  ];

  it("lists every job, newest first, with its age", () => {
    render(<JobFolder jobs={few} />);
    expect(rows().map((row) => row.textContent)).toEqual([
      "CompanyRoleLocationApplicationAge",
      "BoeingInternTulsa, OKApplyToday",
      "BoeingTutorTulsa, OKApply3d",
      "BoeingGraduateTulsa, OKApply10d",
    ]);
  });

  it("links each job to its own application", () => {
    render(<JobFolder jobs={few} />);
    expect(
      screen.getByRole("link", { name: "Apply to Boeing, Tutor" }),
    ).toHaveAttribute("href", "https://example.com/Tutor");
  });

  it("switches between all jobs, internships and new grad", () => {
    render(<JobFolder jobs={few} />);
    expect(tab(/All jobs/)).toHaveAttribute("aria-selected", "true");
    fireEvent.click(tab(/Internships/));
    expect(roles()).toEqual(["Intern"]);
    fireEvent.click(tab(/New grad/));
    expect(roles()).toEqual(["Graduate"]);
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName(/New grad/);
  });

  it("moves between tabs with the arrow keys, around both ends", () => {
    render(<JobFolder jobs={few} />);
    fireEvent.keyDown(tab(/All jobs/), { key: "ArrowLeft" });
    expect(tab(/New grad/)).toHaveFocus();
    expect(roles()).toEqual(["Graduate"]);
    fireEvent.keyDown(tab(/New grad/), { key: "ArrowRight" });
    expect(tab(/All jobs/)).toHaveFocus();
  });

  it("turns pages of 12, and goes back to the first when the tab changes", () => {
    const many = Array.from({ length: 30 }, (_, i) =>
      job(`Job ${i + 1}`, "2027-01-01", "internship"),
    );
    render(<JobFolder jobs={many} />);
    expect(screen.getByRole("status")).toHaveTextContent("1 to 12 of 30");
    expect(button("Previous page")).toBeDisabled();
    fireEvent.click(button("Next page")!);
    expect(roles()[0]).toBe("Job 13");
    fireEvent.click(button("Next page")!);
    expect(screen.getByRole("status")).toHaveTextContent("25 to 30 of 30");
    expect(roles()).toHaveLength(6);
    expect(button("Next page")).toBeDisabled();
    fireEvent.click(tab(/Internships/));
    expect(screen.getByRole("status")).toHaveTextContent("1 to 12 of 30");
  });

  it("says so when a tab has no jobs", () => {
    render(<JobFolder jobs={few.slice(0, 1)} />);
    expect(button("Next page")).not.toBeInTheDocument();
    fireEvent.click(tab(/Internships/));
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
  });
});

it("shows the jobs on the page", () => {
  render(<Jobs />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Job opportunities",
  );
  expect(tab(/All jobs/)).toHaveTextContent(`${jobs.length}`);
});
