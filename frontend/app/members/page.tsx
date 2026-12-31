import type { Metadata } from "next";

import { MemberDirectory } from "@/components/member-directory";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { members } from "@/lib/members";

export const metadata: Metadata = {
  title: "Members | OU SASE",
};

export default function Members() {
  return (
    <>
      <SiteNav />
      <main className="flex flex-1 flex-col">
        <MemberDirectory members={members} />
      </main>
      <SiteFooter />
    </>
  );
}
