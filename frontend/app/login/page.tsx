"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container, Section } from "@/components/ui/Layout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/useAuth";
import { isStaffRole } from "@/lib/types";

function homeFor(role: string | undefined) {
  return isStaffRole(role as "admin" | "exec" | "member") ? "/admin" : "/portal";
}

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, error, signInWithEmail, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const signedIn = await signInWithEmail(email, password);
      router.push(homeFor(signedIn.role));
    } catch {
      // error surfaced via useAuth().error
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <Section tone="soft">
        <Container className="max-w-[560px]">
          <p className="text-body-md text-body">Checking session…</p>
        </Container>
      </Section>
    );
  }

  if (user) {
    const dest = homeFor(user.role);
    return (
      <Section tone="soft">
        <Container className="max-w-[560px]">
          <Card>
            <h1 className="font-display text-title-lg text-ink mb-3">You&apos;re signed in</h1>
            <p className="text-body-md text-body mb-6">Signed in as {user.displayName || user.email}.</p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => router.push(dest)}>{dest === "/admin" ? "Go to admin" : "My profile"}</Button>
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
    <Section tone="soft">
      <Container className="max-w-[560px]">
        <Card>
          <h1 className="font-display text-title-lg text-ink mb-2">Log in</h1>
          <p className="text-body-md text-body mb-6">
            Members, officers, and admins use the same sign-in. New members can{" "}
            <Link href="/signup" className="text-brand-ink font-semibold underline">
              create an account
            </Link>
            .
          </p>

          {error ? (
            <p className="text-negative text-body-sm mb-4" role="alert">
              {error}
            </p>
          ) : null}

          <form onSubmit={handleEmailSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-hairline rounded-md border px-3 py-2 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Password</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-hairline rounded-md border px-3 py-2 text-body-md"
              />
            </label>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <p className="text-body-sm text-muted mt-6">
            Need a profile for recruiters?{" "}
            <Link href="/signup" className="text-brand-ink font-semibold underline">
              Create a member account
            </Link>
          </p>
        </Card>
      </Container>
    </Section>
  );
}
