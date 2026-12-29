"use client";

import { ButtonLink, Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/useAuth";

/**
 * Auth-aware corner of the nav. Signed-out visitors get Log in. Members get
 * their profile. Staff also get the admin link.
 */
export function NavAuthSlot() {
  const { user, loading, isStaff, signOut } = useAuth();

  if (loading) {
    return <div className="h-11 w-[104px]" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <ButtonLink href="/login" variant="secondary" size="md">
        Log in
      </ButtonLink>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {isStaff ? (
        <ButtonLink href="/admin" variant="secondary" size="md">
          Admin
        </ButtonLink>
      ) : null}
      <ButtonLink href="/portal" variant="secondary" size="md">
        My profile
      </ButtonLink>
      <Button variant="text" size="md" onClick={() => signOut()}>
        Sign out
      </Button>
    </div>
  );
}
