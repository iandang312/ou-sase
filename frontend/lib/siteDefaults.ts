import type { SiteContent, SiteStat, TimelineEntry } from "./types";

/** Offline fallback. Matches the rows seeded into Postgres on first boot. */
export const DEFAULT_STATS: SiteStat[] = [
  {
    target: 100,
    suffix: "+",
    label: "active members",
    caption: "Students who show up to GBMs and events",
    tone: "blue",
  },
  {
    target: 12,
    suffix: "+",
    label: "events per year",
    caption: "Workshops, socials, and service days combined",
    tone: "mint",
  },
  {
    target: 5,
    suffix: "+",
    label: "partner companies",
    caption: "Recruiters who come back semester after semester",
    tone: "lavender",
  },
];

export const DEFAULT_TIMELINE: TimelineEntry[] = [
  {
    tag: "Welcome",
    title: "Involvement fair & welcome social",
    body: "New members find SASE early in the semester — tabling, an info session, and a first social to meet the chapter.",
    tone: "peach",
  },
  {
    tag: "Community",
    title: "General body meetings",
    body: "Regular GBMs mix chapter updates, speakers, and food — the steady heartbeat between the bigger events.",
    tone: "peach",
  },
  {
    tag: "Careers",
    title: "Recruiting season",
    body: "Resume workshops and mock interviews line up with employer info sessions, so members walk in prepared.",
    tone: "blue",
  },
  {
    tag: "Culture",
    title: "Cultural celebrations",
    body: "Lunar New Year and other celebrations, open to the whole OU community, not just the chapter.",
    tone: "peach",
  },
  {
    tag: "Careers",
    title: "National convention",
    body: "Chapter members travel to SASE's national convention to recruit, learn, and represent OU.",
    tone: "blue",
  },
  {
    tag: "Service",
    title: "Outreach & volunteer days",
    body: "STEM outreach for younger students and volunteer days that put the chapter's time where its values are.",
    tone: "mint",
  },
];

export const DEFAULT_SITE: SiteContent = {
  contactEmail: "sase@ou.edu",
  joinFormUrl: "",
  instagramUrl: "https://www.instagram.com/",
  linkedinUrl: "https://www.linkedin.com/",
  discordUrl: "https://discord.com/",
  socials: [
    { href: "https://www.instagram.com/", label: "Instagram" },
    { href: "https://www.linkedin.com/", label: "LinkedIn" },
    { href: "https://discord.com/", label: "Discord" },
  ],
  stats: DEFAULT_STATS,
  timeline: DEFAULT_TIMELINE,
};
