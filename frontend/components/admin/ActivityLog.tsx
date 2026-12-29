"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { listActivity } from "@/lib/api";
import type { ActivityEntry } from "@/lib/types";

export function ActivityLog() {
  const [rows, setRows] = useState<ActivityEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const items = await listActivity();
        if (!cancelled) setRows(items);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load the activity log.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-title-md text-ink">Activity</h2>
        <p className="text-body-sm text-body">
          Changes made by admins and the executive board, for the next board&apos;s handoff.
        </p>
      </div>
      {error ? <p className="text-negative text-body-sm">{error}</p> : null}
      {rows === null ? (
        <p className="text-body-sm text-body">Loading activity…</p>
      ) : rows.length === 0 ? (
        <p className="text-body-sm text-body">No staff changes recorded yet.</p>
      ) : (
        rows.map((row) => (
          <Card key={row.id}>
            <p className="text-body-md text-ink font-semibold">
              {row.action} <span className="text-muted font-normal">on {row.entityType}</span>
            </p>
            <p className="text-body-sm text-body">
              {row.actorEmail || "Unknown"} · {new Date(row.createdAt).toLocaleString()}
            </p>
          </Card>
        ))
      )}
    </div>
  );
}
