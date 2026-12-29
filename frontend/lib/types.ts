/**
 * OU SASE shared data model.
 *
 * The API is the contract. Field names are camelCase JSON from FastAPI.
 * Profiles intentionally have no `bio` or `skills`.
 */

export type Role = "admin" | "exec" | "member";

export interface AuthUser {
  id: string;
  email: string;
  displayName?: string | null;
  role: Role;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export function isStaffRole(role: Role | undefined | null): boolean {
  return role === "admin" || role === "exec";
}

/* -------------------------------------------------------------------------- */
/* Members                                                                     */
/* -------------------------------------------------------------------------- */

export type Classification =
  | "Freshman"
  | "Sophomore"
  | "Junior"
  | "Senior"
  | "Graduate"
  | "Alumni";

export type Seeking = "Internship" | "Co-op" | "Full-time" | "Research";

/**
 * A member profile card. Shown to recruiters on /recruitment ONLY when
 * `visibleToRecruiters` is true. Photo and resume are required before a
 * profile can be saved; both are public https URLs.
 */
export interface Member {
  id: string;
  userId?: string;
  firstName: string;
  lastName: string;
  /** Contact email shown with the profile. May differ from the login email. */
  email: string;
  major: string;
  /** Four-digit graduation year, e.g. 2027. */
  gradYear: number;
  classification: Classification;
  photoUrl?: string | null;
  /** Public URL of the resume PDF. Not gated behind authentication. */
  resumeUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  visibleToRecruiters: boolean;
  seeking: Seeking[];
  createdAt: string;
  updatedAt: string;
}

export type MemberDraft = Omit<Member, "id" | "userId" | "createdAt" | "updatedAt">;

/* -------------------------------------------------------------------------- */
/* Sponsors                                                                    */
/* -------------------------------------------------------------------------- */

export type SponsorTier = "Platinum" | "Gold" | "Silver" | "Partner";

export const SPONSOR_TIERS: Record<
  SponsorTier,
  { order: number; label: string; blurb: string }
> = {
  Platinum: { order: 0, label: "Platinum", blurb: "Presenting partners" },
  Gold: { order: 1, label: "Gold", blurb: "Career partners" },
  Silver: { order: 2, label: "Silver", blurb: "Supporting partners" },
  Partner: { order: 3, label: "Partner", blurb: "Community partners" },
};

export interface Sponsor {
  id: string;
  name: string;
  tier: SponsorTier;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  blurb?: string | null;
  since?: number | null;
  active: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

/* -------------------------------------------------------------------------- */
/* Events and the tabletop gallery                                             */
/* -------------------------------------------------------------------------- */

export interface ChapterEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt?: string | null;
  endsAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * A photo scattered on the "tabletop" hero. `rotation` and `scale` are
 * baked into the data, not randomised at render time.
 */
export interface EventPhoto {
  id: string;
  eventId?: string | null;
  photoUrl: string;
  alt: string;
  caption?: string | null;
  eventName?: string | null;
  date?: string | null;
  rotation: number;
  scale: number;
  featured: boolean;
  order: number;
}

/* -------------------------------------------------------------------------- */
/* Exec board catalog (not the login role)                                     */
/* -------------------------------------------------------------------------- */

/**
 * A row in the executive-board catalog. `active: false` keeps past execs
 * on record. Login rights live on the user account (`role`), not here.
 */
export interface ExecBoardMember {
  id: string;
  userId?: string | null;
  email: string;
  displayName: string;
  position: string;
  photoUrl?: string | null;
  active: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

/* -------------------------------------------------------------------------- */
/* Site content                                                                */
/* -------------------------------------------------------------------------- */

export interface SiteStat {
  target: number;
  suffix: string;
  label: string;
  caption: string;
  tone: "blue" | "mint" | "lavender";
}

export interface TimelineEntry {
  id?: string;
  tag: string;
  title: string;
  body: string;
  tone: "blue" | "peach" | "mint";
  sortOrder?: number;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface SiteContent {
  contactEmail: string;
  joinFormUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  discordUrl: string;
  socials: SocialLink[];
  stats: SiteStat[];
  timeline: TimelineEntry[];
}

export interface ActivityEntry {
  id: string;
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  detail?: Record<string, unknown> | null;
  createdAt: string;
}
