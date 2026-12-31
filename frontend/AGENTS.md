<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Calendar events

The events calendar on the home page reads the `events` list in `lib/events.ts`. To add, change or remove an event, edit only that list. The sticky note's place, color and text size follow from it. Read the file again first, since people also edit it by hand.

```ts
{ date: "2027-02-03", title: "General meeting", time: "6 PM", place: "Union" },
```

- **Add:** put one entry in the list, in any order. All four fields are required. If the time or place is missing, ask for it instead of making it up.
- **Change:** find the event by its date and title, and edit only the fields you were asked to. If more than one could match, ask which.
- **Remove:** delete only that entry. The list can be empty, and past events can stay.

Details:

- `date` is `YYYY-MM-DD`. If no year is given, use the next time that date comes up, and tell the user the year and weekday so they can catch a mistake.
- Keep `title` to about 27 characters, or the note hangs over the day below. If it's longer, suggest a shorter one.
- `time` and `place` are plain text. Write times like `6 PM` or `6–8 PM`.
- The calendar is designed for one event a day. If the day is taken, tell the user before adding another.

Afterwards, run `npx prettier --write lib/events.ts`, since CI rejects unformatted files, then `npm test`, which catches impossible dates.
