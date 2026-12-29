"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container, Section } from "@/components/ui/Layout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/useAuth";

export default function SignupPage() {
  const router = useRouter();
  const { user, loading, error, signUp } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signUp(email, password, displayName);
      router.push("/portal");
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
    return (
      <Section tone="soft">
        <Container className="max-w-[560px]">
          <Card>
            <h1 className="font-display text-title-lg text-ink mb-3">You already have an account</h1>
            <p className="text-body-md text-body mb-6">Signed in as {user.email}.</p>
            <Button onClick={() => router.push("/portal")}>Go to my profile</Button>
          </Card>
        </Container>
      </Section>
    );
  }

  return (
    <Section tone="soft">
      <Container className="max-w-[560px]">
        <Card>
          <h1 className="font-display text-title-lg text-ink mb-2">Create a member account</h1>
          <p className="text-body-md text-body mb-6">
            Register to publish the profile recruiters see. Officer access is granted later by an admin.
          </p>
          {error ? (
            <p className="text-negative text-body-sm mb-4" role="alert">
              {error}
            </p>
          ) : null}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-caption-strong text-ink">Name</span>
              <input
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="border-hairline rounded-md border px-3 py-2 text-body-md"
              />
            </label>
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
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-hairline rounded-md border px-3 py-2 text-body-md"
              />
            </label>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating account…" : "Create account"}
            </Button>
          </form>
          <p className="text-body-sm text-muted mt-6">
            Already registered?{" "}
            <Link href="/login" className="text-brand-ink font-semibold underline">
              Log in
            </Link>
          </p>
        </Card>
      </Container>
    </Section>
  );
}
