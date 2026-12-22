"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SaveStatus } from "@/components/admin/SaveStatus";
import { getSiteLive, updateSite } from "@/lib/api";
import { DEFAULT_SITE } from "@/lib/siteDefaults";
import type { SiteContent, SiteStat, TimelineEntry } from "@/lib/types";

const inputClass = "border-hairline rounded-md border px-3 py-2 text-body-md bg-canvas";

export function SiteManager() {
  const [site, setSite] = useState<SiteContent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const row = await getSiteLive();
        if (!cancelled) setSite(row);
      } catch (err) {
        if (!cancelled) {
          setSite(DEFAULT_SITE);
          setLoadError(err instanceof Error ? err.message : "Could not load site content.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function updateStat(index: number, patch: Partial<SiteStat>) {
    if (!site) return;
    setSite({ ...site, stats: site.stats.map((stat, i) => (i === index ? { ...stat, ...patch } : stat)) });
  }

  function updateTimeline(index: number, patch: Partial<TimelineEntry>) {
    if (!site) return;
    setSite({ ...site, timeline: site.timeline.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  }

  async function handleSave() {
    if (!site) return;
    setSaveState("saving");
    setSaveError(null);
    try {
      const saved = await updateSite({
        contactEmail: site.contactEmail,
        joinFormUrl: site.joinFormUrl,
        instagramUrl: site.instagramUrl,
        linkedinUrl: site.linkedinUrl,
        discordUrl: site.discordUrl,
        stats: site.stats,
        timeline: site.timeline,
      });
      setSite(saved);
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      setSaveError(err instanceof Error ? err.message : "Could not save site content.");
    }
  }

  if (!site) return <p className="text-body-sm text-body">Loading site content…</p>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display text-title-md text-ink">Site content</h2>
        <p className="text-body-sm text-body">Stats, the year timeline, contact email, social links, and the join form.</p>
      </div>
      {loadError ? <p className="text-negative text-body-sm">{loadError}</p> : null}
      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-caption-strong text-ink">Contact email</span>
            <input className={inputClass} value={site.contactEmail} onChange={(e) => setSite({ ...site, contactEmail: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-caption-strong text-ink">Join form link</span>
            <input className={inputClass} placeholder="https:// (blank uses /recruitment)" value={site.joinFormUrl} onChange={(e) => setSite({ ...site, joinFormUrl: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-caption-strong text-ink">Instagram</span>
            <input className={inputClass} value={site.instagramUrl} onChange={(e) => setSite({ ...site, instagramUrl: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-caption-strong text-ink">LinkedIn</span>
            <input className={inputClass} value={site.linkedinUrl} onChange={(e) => setSite({ ...site, linkedinUrl: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="text-caption-strong text-ink">Discord</span>
            <input className={inputClass} value={site.discordUrl} onChange={(e) => setSite({ ...site, discordUrl: e.target.value })} />
          </label>
        </div>
      </Card>
      <Card>
        <h3 className="text-title-sm text-ink mb-4 font-semibold">Homepage stats</h3>
        <div className="flex flex-col gap-4">
          {site.stats.map((stat, index) => (
            <div key={`${stat.label}-${index}`} className="grid gap-3 md:grid-cols-4">
              <input className={inputClass} aria-label="Stat target" type="number" value={stat.target} onChange={(e) => updateStat(index, { target: Number(e.target.value) })} />
              <input className={inputClass} aria-label="Stat suffix" value={stat.suffix} onChange={(e) => updateStat(index, { suffix: e.target.value })} />
              <input className={inputClass} aria-label="Stat label" value={stat.label} onChange={(e) => updateStat(index, { label: e.target.value })} />
              <select className={inputClass} aria-label="Stat tone" value={stat.tone} onChange={(e) => updateStat(index, { tone: e.target.value as SiteStat["tone"] })}>
                <option value="blue">blue</option>
                <option value="mint">mint</option>
                <option value="lavender">lavender</option>
              </select>
              <input className={`${inputClass} md:col-span-4`} aria-label="Stat caption" value={stat.caption} onChange={(e) => updateStat(index, { caption: e.target.value })} />
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-title-sm text-ink font-semibold">Year timeline</h3>
          <Button
            variant="secondary"
            onClick={() =>
              setSite({
                ...site,
                timeline: [...site.timeline, { tag: "Community", title: "", body: "", tone: "peach" }],
              })
            }
          >
            Add entry
          </Button>
        </div>
        <div className="flex flex-col gap-4">
          {site.timeline.map((item, index) => (
            <div key={item.id ?? index} className="grid gap-3 md:grid-cols-2">
              <input className={inputClass} aria-label="Timeline tag" value={item.tag} onChange={(e) => updateTimeline(index, { tag: e.target.value })} />
              <select className={inputClass} aria-label="Timeline tone" value={item.tone} onChange={(e) => updateTimeline(index, { tone: e.target.value as TimelineEntry["tone"] })}>
                <option value="blue">blue</option>
                <option value="peach">peach</option>
                <option value="mint">mint</option>
              </select>
              <input className={`${inputClass} md:col-span-2`} aria-label="Timeline title" value={item.title} onChange={(e) => updateTimeline(index, { title: e.target.value })} />
              <textarea className={`${inputClass} md:col-span-2`} aria-label="Timeline body" rows={2} value={item.body} onChange={(e) => updateTimeline(index, { body: e.target.value })} />
              <button
                type="button"
                className="text-negative text-caption self-start underline"
                onClick={() => setSite({ ...site, timeline: site.timeline.filter((_, i) => i !== index) })}
              >
                Remove entry
              </button>
            </div>
          ))}
        </div>
      </Card>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button onClick={handleSave} disabled={saveState === "saving"}>{saveState === "saving" ? "Saving…" : "Save site content"}</Button>
        <SaveStatus state={saveState} savedLabel="Site content saved." errorText={saveError} />
      </div>
    </div>
  );
}
