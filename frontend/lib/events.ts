export type SaseEvent = {
  /** YYYY-MM-DD */
  date: string;
  title: string;
  time: string;
  place: string;
};

/** Everything on the events calendar, in any order. Each one becomes a sticky note, so
    keep titles to about 27 letters. Add one per line, such as:
    { date: "2027-02-03", title: "General meeting", time: "6 PM", place: "Union" }, */
export const events: SaseEvent[] = [
  {
    date: "2027-01-27",
    title: "GBM 1",
    time: "6–8 PM",
    place: "GLG 127",
  },
];
