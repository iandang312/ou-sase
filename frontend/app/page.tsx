import { Scrapbook } from "@/components/scrapbook";
import { SiteNav } from "@/components/site-nav";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <Scrapbook />
      </main>
    </>
  );
}
