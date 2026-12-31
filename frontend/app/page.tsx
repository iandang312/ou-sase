import { Events } from "@/components/events";
import { Scrapbook } from "@/components/scrapbook";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <Scrapbook />
        <Events />
      </main>
      <SiteFooter />
    </>
  );
}
