"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { SaveStatus } from "@/components/admin/SaveStatus";
import { createEvent, deleteEvent, listEvents, updateEvent } from "@/lib/api";
import type { ChapterEvent } from "@/lib/types";

const inputClass = "border-hairline rounded-md border px-3 py-2 text-body-md bg-canvas";

type EventDraft = Omit<ChapterEvent, "id" | "createdAt" | "updatedAt">;

function emptyDraft(): EventDraft {
  return { title: "", description: "", location: "", startsAt: "", endsAt: "" };
}

function toLocal(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromLocal(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function EventsManager() {
  const [events, setEvents] = useState<ChapterEvent[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<EventDraft>(emptyDraft());
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);

  async function refresh() {
    setEvents(await listEvents());
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const rows = await listEvents();
        if (!cancelled) setEvents(rows);
      } catch (err) {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load events.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function startEdit(event: ChapterEvent) {
    setDraft({
      title: event.title,
      description: event.description,
      location: event.location,
      startsAt: toLocal(event.startsAt),
      endsAt: toLocal(event.endsAt),
    });
    setEditingId(event.id);
    setSaveState("idle");
    setSaveError(null);
  }

  async function handleSave() {
    if (!draft.title.trim()) {
      setSaveState("error");
      setSaveError("A title is required.");
      return;
    }
    setSaveState("saving");
    setSaveError(null);
    try {
      const payload = {
        title: draft.title,
        description: draft.description,
        location: draft.location,
        startsAt: fromLocal(draft.startsAt),
        endsAt: fromLocal(draft.endsAt),
      };
      if (editingId === "new") await createEvent(payload);
      else if (editingId) await updateEvent(editingId, payload);
      setSaveState("saved");
      await refresh();
      setTimeout(() => {
        setEditingId(null);
        setSaveState("idle");
      }, 700);
    } catch (err) {
      setSaveState("error");
      setSaveError(err instanceof Error ? err.message : "Failed to save the event.");
    }
  }

  async function handleDelete(id: string) {
    setLoadError(null);
    try {
      await deleteEvent(id);
      await refresh();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to delete the event.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-title-md text-ink">Events</h2>
          <p className="text-body-sm text-body">Create and remove the events the site can attach photos to.</p>
        </div>
        {editingId === null ? (
          <Button
            onClick={() => {
              setDraft(emptyDraft());
              setEditingId("new");
              setSaveState("idle");
            }}
          >
            Add event
          </Button>
        ) : null}
      </div>
      {loadError ? <p className="text-negative text-body-sm">{loadError}</p> : null}
      {editingId !== null ? (
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="text-caption-strong text-ink">Title</span>
              <input className={inputClass} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="text-caption-strong text-ink">Description</span>
              <textarea className={inputClass} rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="text-caption-strong text-ink">Location</span>
              <input className={inputClass} value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Starts</span>
              <input type="datetime-local" className={inputClass} value={draft.startsAt ?? ""} onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Ends</span>
              <input type="datetime-local" className={inputClass} value={draft.endsAt ?? ""} onChange={(e) => setDraft({ ...draft, endsAt: e.target.value })} />
            </label>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button onClick={handleSave} disabled={saveState === "saving"}>{saveState === "saving" ? "Saving…" : "Save"}</Button>
            <Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
            <SaveStatus state={saveState} savedLabel="Event saved." errorText={saveError} />
          </div>
        </Card>
      ) : null}
      <div className="flex flex-col gap-3">
        {events === null ? (
          <p className="text-body-sm text-body">Loading events…</p>
        ) : events.length === 0 ? (
          <p className="text-body-sm text-body">No events yet.</p>
        ) : (
          events.map((event) => (
            <Card key={event.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-body-md text-ink font-semibold">{event.title}</p>
                <p className="text-body-sm text-body">{event.location || "Location not set"}</p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="text" onClick={() => startEdit(event)}>Edit</Button>
                <ConfirmButton onConfirm={() => handleDelete(event.id)} />
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
