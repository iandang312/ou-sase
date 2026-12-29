"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container, Section } from "@/components/ui/Layout";
import { Card } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { R2UploadField } from "@/components/admin/R2UploadField";
import { SaveStatus } from "@/components/admin/SaveStatus";
import { ApiError, getOwnProfile, saveOwnProfile } from "@/lib/api";
import { safeHttpUrl } from "@/lib/safeUrl";
import { useAuth } from "@/lib/useAuth";
import { validateMemberDraft } from "@/lib/validation";
import type { Classification, MemberDraft, Seeking } from "@/lib/types";

const CLASSIFICATIONS: Classification[] = [
  "Freshman",
  "Sophomore",
  "Junior",
  "Senior",
  "Graduate",
  "Alumni",
];
const SEEKING_OPTIONS: Seeking[] = ["Internship", "Co-op", "Full-time", "Research"];
const inputClass = "border-hairline rounded-md border px-3 py-2 text-body-md bg-canvas";

function emptyDraft(email: string): MemberDraft {
  return {
    firstName: "",
    lastName: "",
    email,
    major: "",
    gradYear: new Date().getFullYear() + 1,
    classification: "Freshman",
    photoUrl: "",
    resumeUrl: "",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
    visibleToRecruiters: false,
    seeking: [],
  };
}

export default function PortalPage() {
  const { user, loading } = useAuth();
  const [draft, setDraft] = useState<MemberDraft | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const profile = await getOwnProfile();
        if (cancelled) return;
        setDraft({
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          major: profile.major,
          gradYear: profile.gradYear,
          classification: profile.classification,
          photoUrl: profile.photoUrl ?? "",
          resumeUrl: profile.resumeUrl ?? "",
          linkedinUrl: profile.linkedinUrl ?? "",
          githubUrl: profile.githubUrl ?? "",
          portfolioUrl: profile.portfolioUrl ?? "",
          visibleToRecruiters: profile.visibleToRecruiters,
          seeking: profile.seeking,
        });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setDraft(emptyDraft(user.email));
          return;
        }
        setLoadError(err instanceof Error ? err.message : "Could not load your profile.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleSave() {
    if (!draft) return;
    const invalid = validateMemberDraft(draft);
    if (invalid) {
      setSaveState("error");
      setSaveError(invalid);
      return;
    }
    setSaveState("saving");
    setSaveError(null);
    try {
      const saved = await saveOwnProfile({
        ...draft,
        photoUrl: safeHttpUrl(draft.photoUrl) ?? "",
        resumeUrl: safeHttpUrl(draft.resumeUrl) ?? "",
        linkedinUrl: safeHttpUrl(draft.linkedinUrl),
        githubUrl: safeHttpUrl(draft.githubUrl),
        portfolioUrl: safeHttpUrl(draft.portfolioUrl),
      });
      setDraft({
        ...draft,
        photoUrl: saved.photoUrl ?? "",
        resumeUrl: saved.resumeUrl ?? "",
      });
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      setSaveError(err instanceof Error ? err.message : "Could not save your profile.");
    }
  }

  if (loading) {
    return (
      <Section tone="soft">
        <Container>
          <p className="text-body-md text-body">Checking session…</p>
        </Container>
      </Section>
    );
  }

  if (!user) {
    return (
      <Section tone="soft">
        <Container className="max-w-[560px]">
          <Card>
            <h1 className="font-display text-title-lg text-ink mb-3">Sign in to edit your profile</h1>
            <p className="text-body-md text-body mb-6">
              Member accounts publish the card recruiters see. Photo and resume are required, and both stay public.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/login">Log in</ButtonLink>
              <ButtonLink href="/signup" variant="secondary">
                Create an account
              </ButtonLink>
            </div>
          </Card>
        </Container>
      </Section>
    );
  }

  return (
    <Section tone="soft">
      <Container className="max-w-[760px]">
        <div className="mb-6">
          <h1 className="font-display text-title-lg text-ink">My profile</h1>
          <p className="text-body-sm text-body mt-1">
            Signed in as {user.email}. This is the only record you can change.{" "}
            <Link href="/recruitment" className="text-brand-ink underline">
              See the public roster
            </Link>
            .
          </p>
        </div>
        {loadError ? <p className="text-negative text-body-sm mb-4">{loadError}</p> : null}
        {draft ? (
          <Card>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">First name</span>
                <input className={inputClass} value={draft.firstName} onChange={(e) => setDraft({ ...draft, firstName: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">Last name</span>
                <input className={inputClass} value={draft.lastName} onChange={(e) => setDraft({ ...draft, lastName: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">Contact email</span>
                <input type="email" className={inputClass} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">Major</span>
                <input className={inputClass} value={draft.major} onChange={(e) => setDraft({ ...draft, major: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">Grad year</span>
                <input type="number" className={inputClass} value={draft.gradYear} onChange={(e) => setDraft({ ...draft, gradYear: Number(e.target.value) })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">Classification</span>
                <select className={inputClass} value={draft.classification} onChange={(e) => setDraft({ ...draft, classification: e.target.value as Classification })}>
                  {CLASSIFICATIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <fieldset className="md:col-span-2">
                <legend className="text-caption-strong text-ink mb-1">Seeking</legend>
                <div className="flex flex-wrap gap-4">
                  {SEEKING_OPTIONS.map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-body-sm">
                      <input
                        type="checkbox"
                        checked={draft.seeking.includes(opt)}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            seeking: e.target.checked ? [...draft.seeking, opt] : draft.seeking.filter((s) => s !== opt),
                          })
                        }
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">LinkedIn URL</span>
                <input className={inputClass} value={draft.linkedinUrl ?? ""} onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-caption-strong text-ink">GitHub URL</span>
                <input className={inputClass} value={draft.githubUrl ?? ""} onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="text-caption-strong text-ink">Portfolio URL</span>
                <input className={inputClass} value={draft.portfolioUrl ?? ""} onChange={(e) => setDraft({ ...draft, portfolioUrl: e.target.value })} />
              </label>
              <div className="md:col-span-2">
                <R2UploadField label="Profile photo (required)" folder="members" accept="image/jpeg,image/png,image/webp,image/gif" value={draft.photoUrl} onChange={(url) => setDraft({ ...draft, photoUrl: url ?? "" })} />
              </div>
              <div className="md:col-span-2">
                <R2UploadField label="Resume PDF (required)" folder="resumes" accept="application/pdf" value={draft.resumeUrl} onChange={(url) => setDraft({ ...draft, resumeUrl: url ?? "" })} />
              </div>
            </div>
            <label className="mt-5 flex items-start gap-3">
              <input type="checkbox" className="mt-1" checked={draft.visibleToRecruiters} onChange={(e) => setDraft({ ...draft, visibleToRecruiters: e.target.checked })} />
              <span>
                <span className="text-body-md text-ink font-semibold">Visible to recruiters</span>
                {draft.visibleToRecruiters ? <Badge tone="positive" className="ml-2">Live</Badge> : <Badge tone="neutral" className="ml-2">Hidden</Badge>}
                <span className="text-body-sm text-body mt-1 block">
                  When this is on, your name, photo, major, links, and resume appear on the public recruitment page.
                </span>
              </span>
            </label>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button onClick={handleSave} disabled={saveState === "saving"}>{saveState === "saving" ? "Saving…" : "Save profile"}</Button>
              <SaveStatus state={saveState} savedLabel="Profile saved." errorText={saveError} />
            </div>
          </Card>
        ) : loadError ? null : (
          <p className="text-body-sm text-body">Loading your profile…</p>
        )}
      </Container>
    </Section>
  );
}
