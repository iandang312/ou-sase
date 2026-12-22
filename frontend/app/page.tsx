import { FeatureCards } from "@/components/home/FeatureCards";
import { Hero } from "@/components/home/Hero";
import { JoinCta } from "@/components/home/JoinCta";
import { StatRow } from "@/components/home/StatRow";
import { TabletopSection } from "@/components/home/TabletopSection";
import { YearTimeline } from "@/components/home/YearTimeline";
import { getSite, listEventPhotos } from "@/lib/api";

/**
 * Re-render from the API at most once a minute so admin edits show up
 * without a redeploy. Fetches fall back to the seeded copy when the API
 * is unreachable (including during `next build`).
 */
export const revalidate = 60;

export default async function Home() {
  const [photos, site] = await Promise.all([listEventPhotos(), getSite()]);

  return (
    <>
      <Hero />
      <TabletopSection photos={photos} />
      <FeatureCards />
      <StatRow stats={site.stats} />
      <YearTimeline items={site.timeline} />
      <JoinCta joinFormUrl={site.joinFormUrl} />
    </>
  );
}
