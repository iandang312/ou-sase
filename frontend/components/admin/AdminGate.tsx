"use client";

/**
 * Client-side gate for everything under /admin.
 *
 * UX only. FastAPI re-checks the caller's role on every request. Admin and
 * exec accounts can open this area. Members are sent to their own profile.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container, Section } from "@/components/ui/Layout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useAuth } from "@/lib/useAuth";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/sponsors", label: "Sponsors" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/photos", label: "Event photos" },
  { href: "/admin/site", label: "Site content" },
  { href: "/admin/execs", label: "Officers" },
  { href: "/admin/activity", label: "Activity" },
] as const;

export function AdminGate({ children }: { children: ReactNode }) {
  const { user, loading, isStaff, signOut } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return (
      <Section tone="soft">
        <Container className="max-w-[560px]">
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
            <h1 className="font-display text-title-lg text-ink mb-3">Sign in required</h1>
            <p className="text-body-md text-body mb-6">
              Sign in with an admin or executive-board account to manage the site.
            </p>
            <ButtonLink href="/login">Go to login</ButtonLink>
          </Card>
        </Container>
      </Section>
    );
  }

  if (!isStaff) {
    return (
      <Section tone="soft">
        <Container className="max-w-[560px]">
          <Card>
            <h1 className="font-display text-title-lg text-ink mb-3">Members manage their own profile</h1>
            <p className="text-body-md text-body mb-6">
              Signed in as {user.email}. This area is for the executive board. Your account can
              update the profile recruiters see, and nothing else.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/portal">My profile</ButtonLink>
              <Button variant="secondary" onClick={() => signOut()}>
                Sign out
              </Button>
            </div>
          </Card>
        </Container>
      </Section>
    );
  }

  return (
    <div className="min-h-[70vh]">
      <div className="border-hairline bg-surface-card border-b">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="min-w-0">
            <p className="text-caption-strong text-muted uppercase tracking-[0.08em]">OU SASE admin</p>
            <p className="text-body-sm text-body truncate">
              Signed in as <span className="text-ink font-semibold">{user.displayName || user.email}</span>
              <Badge tone="brand" className="ml-2 align-middle">
                {user.role}
              </Badge>
            </p>
          </div>
          <Button variant="secondary" size="md" onClick={() => signOut()}>
            Sign out
          </Button>
        </Container>
      </div>

      <div className="border-hairline bg-surface-soft border-b">
        <Container>
          <nav aria-label="Admin sections" className="-mb-px flex flex-wrap gap-1 overflow-x-auto py-1">
            {NAV_ITEMS.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-body-sm whitespace-nowrap rounded-t-md border-b-2 px-3 py-2.5 font-medium transition-colors ${
                    active ? "border-brand-ink text-brand-ink" : "text-muted hover:text-ink border-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </Container>
      </div>

      <Section tone="soft" className="pt-6">
        <Container>{children}</Container>
      </Section>
    </div>
  );
}
