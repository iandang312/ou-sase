import { DEFAULT_SITE } from "./siteDefaults";
import type {
  ActivityEntry,
  AuthUser,
  ChapterEvent,
  EventPhoto,
  ExecBoardMember,
  Member,
  MemberDraft,
  SiteContent,
  Sponsor,
} from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const TOKEN_KEY = "ou-sase-token";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: unknown };
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) {
      return body.detail
        .map((item) => {
          if (item && typeof item === "object" && "msg" in item) {
            const loc = "loc" in item && Array.isArray(item.loc) ? item.loc.join(".") : "";
            return loc ? `${loc}: ${String(item.msg)}` : String(item.msg);
          }
          return String(item);
        })
        .join(" ");
    }
  } catch {
    /* ignore */
  }
  return res.statusText || "Request failed";
}

export async function api<T>(path: string, init: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

async function publicGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  user: AuthUser;
}

export function signup(email: string, password: string, displayName: string) {
  return api<TokenResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password, displayName: displayName || undefined }),
  });
}

export function login(email: string, password: string) {
  return api<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return api<AuthUser>("/auth/me", {}, true);
}

function memberBody(draft: MemberDraft) {
  return {
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    email: draft.email.trim(),
    major: draft.major.trim(),
    gradYear: draft.gradYear,
    classification: draft.classification,
    photoUrl: draft.photoUrl,
    resumeUrl: draft.resumeUrl,
    linkedinUrl: draft.linkedinUrl || null,
    githubUrl: draft.githubUrl || null,
    portfolioUrl: draft.portfolioUrl || null,
    visibleToRecruiters: draft.visibleToRecruiters,
    seeking: draft.seeking,
  };
}

export function listVisibleMembers() {
  return publicGet<Member[]>("/members/public", []);
}

/** Browser fetch for admin screens. Throws on failure instead of falling back. */
export function listEventPhotosLive() {
  return api<EventPhoto[]>("/event-photos");
}

export function getSiteLive() {
  return api<SiteContent>("/site");
}

export function listAllMembers() {
  return api<Member[]>("/members", {}, true);
}

export function getOwnProfile() {
  return api<Member>("/members/me", {}, true);
}

export function saveOwnProfile(draft: MemberDraft) {
  return api<Member>("/members/me", { method: "PUT", body: JSON.stringify(memberBody(draft)) }, true);
}

export function updateMember(id: string, draft: MemberDraft) {
  return api<Member>(
    `/members/${id}`,
    { method: "PATCH", body: JSON.stringify(memberBody(draft)) },
    true,
  );
}

export function deleteMember(id: string) {
  return api<void>(`/members/${id}`, { method: "DELETE" }, true);
}

export function listSponsors(activeOnly = true) {
  if (activeOnly) return publicGet<Sponsor[]>("/sponsors", []);
  return api<Sponsor[]>("/sponsors?include_inactive=true", {}, true);
}

function sponsorBody(sponsor: Omit<Sponsor, "id">) {
  return {
    name: sponsor.name.trim(),
    tier: sponsor.tier,
    logoUrl: sponsor.logoUrl || null,
    websiteUrl: sponsor.websiteUrl || null,
    blurb: sponsor.blurb || null,
    since: sponsor.since ?? null,
    active: sponsor.active,
    order: sponsor.order,
  };
}

export function createSponsor(sponsor: Omit<Sponsor, "id">) {
  return api<Sponsor>("/sponsors", { method: "POST", body: JSON.stringify(sponsorBody(sponsor)) }, true);
}

export function updateSponsor(id: string, sponsor: Omit<Sponsor, "id">) {
  return api<Sponsor>(`/sponsors/${id}`, { method: "PATCH", body: JSON.stringify(sponsorBody(sponsor)) }, true);
}

export async function upsertSponsor(sponsor: Omit<Sponsor, "id"> & { id?: string }) {
  const { id, ...data } = sponsor;
  if (id) return updateSponsor(id, data);
  return createSponsor(data);
}

export function deleteSponsor(id: string) {
  return api<void>(`/sponsors/${id}`, { method: "DELETE" }, true);
}

export function listEvents() {
  return api<ChapterEvent[]>("/events", {}, true);
}

function eventBody(event: Omit<ChapterEvent, "id" | "createdAt" | "updatedAt">) {
  return {
    title: event.title.trim(),
    description: event.description ?? "",
    location: event.location ?? "",
    startsAt: event.startsAt || null,
    endsAt: event.endsAt || null,
  };
}

export function createEvent(event: Omit<ChapterEvent, "id" | "createdAt" | "updatedAt">) {
  return api<ChapterEvent>("/events", { method: "POST", body: JSON.stringify(eventBody(event)) }, true);
}

export function updateEvent(id: string, event: Omit<ChapterEvent, "id" | "createdAt" | "updatedAt">) {
  return api<ChapterEvent>(`/events/${id}`, { method: "PATCH", body: JSON.stringify(eventBody(event)) }, true);
}

export function deleteEvent(id: string) {
  return api<void>(`/events/${id}`, { method: "DELETE" }, true);
}

export function listEventPhotos() {
  return publicGet<EventPhoto[]>("/event-photos", []);
}

function eventPhotoBody(photo: Omit<EventPhoto, "id">) {
  return {
    photoUrl: photo.photoUrl,
    alt: photo.alt.trim(),
    caption: photo.caption || null,
    eventName: photo.eventName || null,
    eventId: photo.eventId || null,
    date: photo.date || null,
    rotation: photo.rotation,
    scale: photo.scale,
    featured: photo.featured,
    order: photo.order,
  };
}

export function createEventPhoto(photo: Omit<EventPhoto, "id">) {
  return api<EventPhoto>(
    "/event-photos",
    { method: "POST", body: JSON.stringify(eventPhotoBody(photo)) },
    true,
  );
}

export function updateEventPhoto(id: string, photo: Omit<EventPhoto, "id">) {
  return api<EventPhoto>(
    `/event-photos/${id}`,
    { method: "PATCH", body: JSON.stringify(eventPhotoBody(photo)) },
    true,
  );
}

export async function upsertEventPhoto(photo: Omit<EventPhoto, "id"> & { id?: string }) {
  const { id, ...data } = photo;
  if (id) return updateEventPhoto(id, data);
  return createEventPhoto(data);
}

export function deleteEventPhoto(id: string) {
  return api<void>(`/event-photos/${id}`, { method: "DELETE" }, true);
}

export function listExecs() {
  return api<ExecBoardMember[]>("/execs", {}, true);
}

function execBody(body: Omit<ExecBoardMember, "id" | "createdAt" | "updatedAt">) {
  return {
    email: body.email.trim(),
    displayName: body.displayName.trim(),
    position: body.position.trim(),
    photoUrl: body.photoUrl || null,
    active: body.active,
    sortOrder: body.sortOrder,
    userId: body.userId || null,
  };
}

export function createExec(body: Omit<ExecBoardMember, "id" | "createdAt" | "updatedAt">) {
  return api<ExecBoardMember>("/execs", { method: "POST", body: JSON.stringify(execBody(body)) }, true);
}

export function updateExec(id: string, body: Omit<ExecBoardMember, "id" | "createdAt" | "updatedAt">) {
  return api<ExecBoardMember>(`/execs/${id}`, { method: "PATCH", body: JSON.stringify(execBody(body)) }, true);
}

export function deleteExec(id: string) {
  return api<void>(`/execs/${id}`, { method: "DELETE" }, true);
}

export function listUsers() {
  return api<AuthUser[]>("/users", {}, true);
}

export function updateUser(id: string, patch: { role?: AuthUser["role"]; active?: boolean }) {
  return api<AuthUser>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(patch) }, true);
}

export function getSite() {
  return publicGet<SiteContent>("/site", DEFAULT_SITE);
}

export function updateSite(body: Omit<SiteContent, "socials">) {
  return api<SiteContent>(
    "/site",
    {
      method: "PUT",
      body: JSON.stringify({
        contactEmail: body.contactEmail.trim(),
        joinFormUrl: body.joinFormUrl.trim(),
        instagramUrl: body.instagramUrl.trim(),
        linkedinUrl: body.linkedinUrl.trim(),
        discordUrl: body.discordUrl.trim(),
        stats: body.stats,
        timeline: body.timeline.map((item) => ({
          id: item.id,
          tag: item.tag,
          title: item.title,
          body: item.body,
          tone: item.tone,
        })),
      }),
    },
    true,
  );
}

export function listActivity() {
  return api<ActivityEntry[]>("/activity", {}, true);
}

export async function uploadPublicFile(folder: string, file: File): Promise<string> {
  const body = new FormData();
  body.append("folder", folder);
  body.append("file", file);
  const result = await api<{ publicUrl: string }>("/uploads", { method: "POST", body }, true);
  return result.publicUrl;
}
