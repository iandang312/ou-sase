import { EventsCalendar } from "@/components/events-calendar";
import { events } from "@/lib/events";
import styles from "./events.module.css";

/** The invitation to join and the events calendar, with the last wave below. */
export function Events() {
  return (
    <section className={styles.section}>
      <div className={styles.content}>
        <h2 className={styles.heading}>
          <span>Interested in joining?</span>{" "}
          <span>Check out our upcoming events!</span>
        </h2>
        <div className={styles.calendar}>
          <EventsCalendar events={events} />
        </div>
      </div>
    </section>
  );
}
