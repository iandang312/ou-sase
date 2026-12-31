"use client";

import {
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { SaseEvent } from "@/lib/events";
import styles from "./events-calendar.module.css";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// As many as any month needs, so the calendar is always the same height.
const weeksShown = 6;
const tilts = [-2.4, 1.8, 2.2, -1.6]; // Degrees, for one sticky note after another.

// Dates are YYYY-MM-DD, and always worked out in UTC so none of them shift by a day.
// Months count from 0. A day or month past the end runs on into the next one.
function toDate(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function toNumbers(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month: month - 1, day, weekday: new Date(date).getUTCDay() };
}

function format(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}

function getToday() {
  const now = new Date();
  return toDate(now.getFullYear(), now.getMonth(), now.getDate());
}

const neverChanges = () => () => {};

type ViewProps = {
  today: string | null;
  notesOn: (date: string) => ReactNode;
};

/** Events as sticky notes on a sheet of ruled paper. Shows a month, or a week on
    phones, where the days of a month are too small for notes. */
export function EventsCalendar({ events }: { events: SaseEvent[] }) {
  // The page is built ahead of time, so the days stay blank until it opens in a
  // browser, which knows today's date.
  const today = useSyncExternalStore(neverChanges, getToday, () => null);

  const inOrder = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const next = inOrder.find((event) => today && event.date >= today);
  const notesOn = (date: string) => {
    const notes = inOrder.flatMap((event, i) =>
      event.date === date ? [<Note key={i} event={event} position={i} />] : [],
    );
    return notes.length > 0 && <div className={styles.notes}>{notes}</div>;
  };

  return (
    <>
      <Month today={today} notesOn={notesOn} />
      <Week today={today} notesOn={notesOn} opensOn={next?.date ?? today} />
    </>
  );
}

function Month({ today, notesOn }: ViewProps) {
  const [ahead, setAhead] = useState(0); // Months from this one.

  let name = "";
  let month = "";
  let weeks: (string | null)[][] = Array(weeksShown).fill(Array(7).fill(null));
  if (today) {
    const now = toNumbers(today);
    const first = toDate(now.year, now.month + ahead, 1);
    const { year, month: index, weekday } = toNumbers(first);
    name = format(first, { month: "long", year: "numeric" });
    month = first.slice(0, 7);
    weeks = Array.from({ length: weeksShown }, (_, w) =>
      weekdays.map((_, i) => toDate(year, index, 1 - weekday + w * 7 + i)),
    );
  }

  return (
    <Paper className={styles.month}>
      <Bar unit="month" onMove={(by) => setAhead(ahead + by)}>
        <span id="calendar-month">{name}</span>
      </Bar>
      <table aria-labelledby="calendar-month">
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th key={weekday} scope="col">
                {weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((date, i) => (
                <td
                  key={i}
                  aria-current={date && date === today ? "date" : undefined}
                  data-outside={(date && !date.startsWith(month)) || undefined}
                >
                  {date && (
                    <>
                      <time dateTime={date}>{toNumbers(date).day}</time>
                      {notesOn(date)}
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Paper>
  );
}

/** Starts on the week of the next event, since many weeks have none. */
function Week({
  today,
  notesOn,
  opensOn,
}: ViewProps & { opensOn: string | null }) {
  const [ahead, setAhead] = useState(0); // Weeks from the first one shown.

  let name = "";
  let days: string[] = [];
  if (opensOn) {
    const { year, month, day, weekday } = toNumbers(opensOn);
    days = weekdays.map((_, i) =>
      toDate(year, month, day - weekday + ahead * 7 + i),
    );
    const [first, last] = [days[0], days[6]];
    const sameMonth = first.slice(0, 7) === last.slice(0, 7);
    name = `${format(first, { month: "short", day: "numeric" })} – ${format(
      last,
      { month: sameMonth ? undefined : "short", day: "numeric" },
    )}`;
  }

  return (
    <Paper className={styles.week}>
      <Bar unit="week" onMove={(by) => setAhead(ahead + by)}>
        {name}
      </Bar>
      <ol>
        {weekdays.map((weekday, i) => (
          <li
            key={weekday}
            aria-current={days[i] && days[i] === today ? "date" : undefined}
          >
            <span className={styles.day}>
              {weekday}{" "}
              {days[i] && (
                <time dateTime={days[i]}>{toNumbers(days[i]).day}</time>
              )}
            </span>
            {days[i] && notesOn(days[i])}
          </li>
        ))}
      </ol>
    </Paper>
  );
}

function Paper({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`${styles.paper} ${className}`}>
      <div aria-hidden className={styles.sheet}>
        <i />
        <i />
        <i />
      </div>
      {children}
    </div>
  );
}

function Bar({
  unit,
  onMove,
  children,
}: {
  unit: string;
  onMove: (by: 1 | -1) => void;
  children: ReactNode;
}) {
  return (
    <div className={styles.bar}>
      <button
        type="button"
        aria-label={`Previous ${unit}`}
        onClick={() => onMove(-1)}
      >
        <Arrow />
      </button>
      <p aria-live="polite">{children}</p>
      <button
        type="button"
        aria-label={`Next ${unit}`}
        onClick={() => onMove(1)}
      >
        <Arrow />
      </button>
    </div>
  );
}

/** Every other note is lavender, and each tilts a little differently. */
function Note({ event, position }: { event: SaseEvent; position: number }) {
  const tilt = `${tilts[position % tilts.length]}deg`;
  // Too long for big letters, or has a word that is.
  const isLong = event.title.length > 16 || /[^\s/]{9}/.test(event.title);
  return (
    <div
      className={`${styles.note} ${position % 2 ? styles.lavender : ""}`}
      style={{ "--tilt": tilt } as CSSProperties}
    >
      {/* Lets a title break after a slash, instead of in the middle of a word. */}
      <p className={styles.title} data-long={isLong || undefined}>
        {event.title.replaceAll("/", "/\u200b")}
      </p>
      <div className={styles.details}>
        <p>{event.time}</p>
        <p>{event.place}</p>
      </div>
    </div>
  );
}

/** Points left, in the same square pixels as the background. */
function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 6 9" shapeRendering="crispEdges">
      <path d="M4 0h2v1h-1v1h-1v1h-1v1h-1v1h1v1h1v1h1v1h1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1v-1h1z" />
    </svg>
  );
}
