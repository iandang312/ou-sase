"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmButton } from "./ConfirmButton";
import { R2UploadField } from "./R2UploadField";
import { SaveStatus } from "./SaveStatus";
import { createExec, deleteExec, listExecs, listUsers, updateExec, updateUser } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import type { AuthUser, ExecBoardMember, Role } from "@/lib/types";

const ROLES: Role[] = ["member", "exec", "admin"];
const inputClass = "border-hairline rounded-md border px-3 py-2 text-body-md bg-canvas";

const ROLE_HELP: Record<Role, string> = {
  admin: "Full site management, including changing other people's roles.",
  exec: "Can manage content and events. Cannot change roles or remove an admin.",
  member: "Can edit only their own member profile.",
};

type BoardDraft = Omit<ExecBoardMember, "id" | "createdAt" | "updatedAt">;

function emptyBoard(): BoardDraft {
  return {
    email: "",
    displayName: "",
    position: "",
    photoUrl: "",
    active: true,
    sortOrder: 0,
    userId: "",
  };
}

export function ExecsManager() {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [board, setBoard] = useState<ExecBoardMember[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState<BoardDraft>(emptyBoard());
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);

  async function refresh() {
    const [accounts, catalog] = await Promise.all([listUsers(), listExecs()]);
    setUsers(accounts);
    setBoard(catalog);
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [accounts, catalog] = await Promise.all([listUsers(), listExecs()]);
        if (!cancelled) {
          setUsers(accounts);
          setBoard(catalog);
        }
      } catch (err) {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load officers.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function changeAccess(user: AuthUser, patch: { role?: Role; active?: boolean }) {
    setNotice(null);
    setLoadError(null);
    try {
      await updateUser(user.id, patch);
      setNotice(`Updated ${user.email}.`);
      await refresh();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not update that account.");
    }
  }

  async function saveBoard() {
    if (!draft.email.trim() || !draft.displayName.trim() || !draft.position.trim()) {
      setSaveState("error");
      setSaveError("Email, name, and position are required.");
      return;
    }
    setSaveState("saving");
    setSaveError(null);
    try {
      const payload = { ...draft, userId: draft.userId || null, photoUrl: draft.photoUrl || null };
      if (editingId === "new") await createExec(payload);
      else if (editingId) await updateExec(editingId, payload);
      setSaveState("saved");
      await refresh();
      setTimeout(() => {
        setEditingId(null);
        setSaveState("idle");
      }, 700);
    } catch (err) {
      setSaveState("error");
      setSaveError(err instanceof Error ? err.message : "Could not save the board entry.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="font-display text-title-md text-ink">Accounts</h2>
        <p className="text-body-sm text-body max-w-[68ch]">
          Login role is separate from the public board list. Only an admin can change a role or
          deactivate an account. An exec can read this list and cannot remove admin access.
        </p>
      </div>
      {loadError ? <p className="text-negative text-body-sm">{loadError}</p> : null}
      {notice ? <p className="text-body-sm text-positive">{notice}</p> : null}
      <div className="flex flex-col gap-3">
        {users.map((account) => (
          <Card key={account.id} className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-body-md text-ink font-semibold">
                {account.displayName || account.email}{" "}
                <Badge tone={account.role === "admin" ? "brand" : account.role === "exec" ? "mint" : "neutral"}>
                  {account.role}
                </Badge>
                {!account.active ? <Badge tone="neutral">Inactive</Badge> : null}
              </p>
              <p className="text-body-sm text-body">{account.email}</p>
              <p className="text-caption text-muted">{ROLE_HELP[account.role]}</p>
            </div>
            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-body-sm">
                  <span className="sr-only">Role for {account.email}</span>
                  <select
                    className={inputClass}
                    value={account.role}
                    onChange={(e) => changeAccess(account, { role: e.target.value as Role })}
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </label>
                <Button variant="text" onClick={() => changeAccess(account, { active: !account.active })}>
                  {account.active ? "Deactivate" : "Reactivate"}
                </Button>
              </div>
            ) : (
              <p className="text-caption text-muted">Role changes are admin-only.</p>
            )}
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-title-md text-ink">Executive board catalog</h2>
          <p className="text-body-sm text-body max-w-[68ch]">
            Past officers stay in this list with Active turned off. Turning someone off here does
            not change their login role.
          </p>
        </div>
        {editingId === null ? (
          <Button
            onClick={() => {
              setDraft(emptyBoard());
              setEditingId("new");
              setSaveState("idle");
            }}
          >
            Add board member
          </Button>
        ) : null}
      </div>

      {editingId !== null ? (
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Name</span>
              <input className={inputClass} value={draft.displayName} onChange={(e) => setDraft({ ...draft, displayName: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Email</span>
              <input type="email" className={inputClass} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Position</span>
              <input className={inputClass} value={draft.position} onChange={(e) => setDraft({ ...draft, position: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Sort order</span>
              <input type="number" className={inputClass} value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })} />
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
              <span className="text-body-sm text-ink">Active this year</span>
            </label>
            <div className="md:col-span-2">
              <R2UploadField
                label="Photo"
                folder="members"
                accept="image/jpeg,image/png,image/webp,image/gif"
                value={draft.photoUrl}
                onChange={(url) => setDraft({ ...draft, photoUrl: url ?? "" })}
              />
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button onClick={saveBoard} disabled={saveState === "saving"}>{saveState === "saving" ? "Saving…" : "Save"}</Button>
            <Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
            <SaveStatus state={saveState} savedLabel="Board entry saved." errorText={saveError} />
          </div>
        </Card>
      ) : null}

      <div className="flex flex-col gap-3">
        {board.length === 0 ? (
          <p className="text-body-sm text-body">No board history yet.</p>
        ) : (
          board.map((person) => (
            <Card key={person.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-body-md text-ink font-semibold">
                  {person.displayName} <Badge tone="brand">{person.position}</Badge>{" "}
                  {person.active ? <Badge tone="positive">Active</Badge> : <Badge tone="neutral">Past</Badge>}
                </p>
                <p className="text-body-sm text-body">{person.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="text"
                  onClick={() => {
                    setDraft({
                      email: person.email,
                      displayName: person.displayName,
                      position: person.position,
                      photoUrl: person.photoUrl ?? "",
                      active: person.active,
                      sortOrder: person.sortOrder,
                      userId: person.userId ?? "",
                    });
                    setEditingId(person.id);
                    setSaveState("idle");
                  }}
                >
                  Edit
                </Button>
                <ConfirmButton
                  onConfirm={async () => {
                    await deleteExec(person.id);
                    await refresh();
                  }}
                />
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
