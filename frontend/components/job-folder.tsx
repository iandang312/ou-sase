"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { Job } from "@/lib/jobs";
import { useToday } from "@/lib/use-today";
import styles from "./job-folder.module.css";

const tabs = [
  { label: "All jobs", color: styles.pink },
  { label: "Internships", color: styles.lavender, kind: "internship" },
  { label: "New grad", color: styles.peach, kind: "new grad" },
];
const jobsPerPage = 12;

/** A file folder of jobs, newest first. Its tabs switch between all of them, internships
    and new grad jobs. */
export function JobFolder({ jobs }: { jobs: Job[] }) {
  const today = useToday();
  const folder = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0); // Which tab.
  const [page, setPage] = useState(0);

  const newestFirst = [...jobs].sort((a, b) =>
    b.posted.localeCompare(a.posted),
  );
  const lists = tabs.map(({ kind }) =>
    newestFirst.filter((job) => !kind || job.kind === kind),
  );
  const list = lists[open];
  const start = page * jobsPerPage;
  const shown = list.slice(start, start + jobsPerPage);

  function openTab(tab: number) {
    setOpen(tab);
    setPage(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    const tab = (open + by + tabs.length) % tabs.length;
    openTab(tab);
    (event.currentTarget.parentElement!.children[tab] as HTMLElement).focus();
  }

  function turnPage(by: 1 | -1) {
    setPage(page + by);
    // On phones, the arrows are a long way below the first job.
    if (folder.current!.getBoundingClientRect().top < 0) {
      folder.current!.scrollIntoView();
    }
  }

  return (
    <div
      ref={folder}
      className={`${styles.folder} ${tabs[open].color}`}
      style={{ "--rows": jobsPerPage } as CSSProperties}
    >
      <div role="tablist" aria-label="Type of job" className={styles.tabs}>
        {tabs.map(({ label, color }, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`jobs-tab-${i}`}
            aria-selected={i === open}
            aria-controls="jobs-panel"
            tabIndex={i === open ? 0 : -1}
            className={`${styles.tab} ${color}`}
            onClick={() => openTab(i)}
            onKeyDown={onKeyDown}
          >
            {label} <span className={styles.count}>{lists[i].length}</span>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="jobs-panel"
        aria-labelledby={`jobs-tab-${open}`}
        className={styles.body}
      >
        <div className={styles.sheet}>
          {shown.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th scope="col">Company</th>
                  <th scope="col">Role</th>
                  <th scope="col">Location</th>
                  <th scope="col">Application</th>
                  <th scope="col">Age</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((job, i) => (
                  <Row key={start + i} job={job} today={today} />
                ))}
              </tbody>
            </table>
          ) : (
            <p className={styles.empty}>Nothing here yet. Check back soon.</p>
          )}
        </div>
        <div className={styles.bottom}>
          <p role="status">
            {shown.length > 0 &&
              `${start + 1} to ${start + shown.length} of ${list.length}`}
          </p>
          {list.length > jobsPerPage && (
            <div className={styles.arrows}>
              <button
                type="button"
                aria-label="Previous page"
                disabled={page === 0}
                onClick={() => turnPage(-1)}
              >
                <Arrow />
              </button>
              <button
                type="button"
                aria-label="Next page"
                disabled={start + jobsPerPage >= list.length}
                onClick={() => turnPage(1)}
              >
                <Arrow />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ job, today }: { job: Job; today: string | null }) {
  const age = today && daysBetween(job.posted, today);
  return (
    <tr>
      <td className={styles.company}>{job.company}</td>
      <td className={styles.role}>{job.role}</td>
      <td className={styles.location}>{job.location}</td>
      <td className={styles.apply}>
        <a
          href={job.url}
          target="_blank"
          aria-label={`Apply to ${job.company}, ${job.role}`}
        >
          Apply
        </a>
      </td>
      <td className={styles.age}>
        {age !== null && (
          <time dateTime={job.posted} data-new={age === 0 || undefined}>
            {age === 0 ? "Today" : `${age}d`}
          </time>
        )}
      </td>
    </tr>
  );
}

/** Never below 0, for a job posted where it is already tomorrow. */
function daysBetween(from: string, to: string) {
  return Math.max(0, (Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** Points left, in square pixels. */
function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 4 7" shapeRendering="crispEdges">
      <path d="M0 3h1v-1h1v-1h1v-1h1v7h-1v-1h-1v-1h-1v-1h-1z" />
    </svg>
  );
}
