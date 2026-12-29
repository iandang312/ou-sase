"use client";

import { motion, useTransform } from "motion/react";

import { Container, Section, SectionHeading } from "@/components/ui/Layout";
import { ScrollScene, useScene, useSceneValue } from "@/components/ui/ScrollScene";
import { DEFAULT_TIMELINE } from "@/lib/siteDefaults";
import type { TimelineEntry } from "@/lib/types";

interface TimelineItem {
  tag: string;
  title: string;
  body: string;
  tone: "blue" | "peach" | "mint";
}

const TONE_STYLES: Record<TimelineItem["tone"], { wash: string; fill: string; ink: string }> = {
  blue: { wash: "bg-pastel-blue-soft", fill: "bg-pastel-blue", ink: "text-pastel-blue-ink" },
  peach: { wash: "bg-pastel-peach-soft", fill: "bg-pastel-peach", ink: "text-pastel-peach-ink" },
  mint: { wash: "bg-pastel-mint-soft", fill: "bg-pastel-mint", ink: "text-pastel-mint-ink" },
};

/**
 * The horizontal scrub. Reads scene progress and slides a track that is
 * `count * 100%` wide by `-100 * (count - 1) / count` percent of its own
 * width — percentage math, not a measured pixel width, so it holds at any
 * viewport size without a resize observer.
 */
function TimelineTrack({ items }: { items: TimelineItem[] }) {
  const count = Math.max(items.length, 1);
  const { isStatic } = useScene();
  const raw = useSceneValue([0.06, 0.94], [0, (-100 * (count - 1)) / count]);
  const x = useTransform(raw, (v) => `${v}%`);

  if (isStatic) {
    return (
      <Container>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => {
            const tone = TONE_STYLES[item.tone];
            return (
              <li
                key={item.title}
                className="rounded-xl border border-hairline bg-surface-card p-6"
              >
                <span className="text-caption text-muted font-mono uppercase tracking-[0.08em]">
                  {String(i + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
                <span
                  className={`mt-2 inline-flex items-center rounded-pill px-3 py-1 text-caption-strong uppercase tracking-[0.06em] ${tone.fill} ${tone.ink}`}
                >
                  {item.tag}
                </span>
                <h3 className="text-title-sm text-ink mt-3">{item.title}</h3>
                <p className="text-body-sm text-body mt-2">{item.body}</p>
              </li>
            );
          })}
        </ol>
      </Container>
    );
  }

  return (
    <motion.div className="flex h-full" style={{ width: `${count * 100}%`, x }}>
      {items.map((item, i) => {
        const tone = TONE_STYLES[item.tone];
        return (
          <div
            key={item.title}
            className="flex h-full flex-shrink-0 items-center justify-center px-4"
            style={{ width: `${100 / count}%` }}
          >
            <div className="relative mx-auto flex max-w-[560px] flex-col items-center gap-4 text-center">
              <div
                aria-hidden
                className={`pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full ${tone.wash} blur-2xl`}
              />
              <span className="text-caption text-muted font-mono relative uppercase tracking-[0.08em]">
                {String(i + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <span
                className={`relative inline-flex items-center rounded-pill px-3 py-1 text-caption-strong uppercase tracking-[0.06em] ${tone.fill} ${tone.ink}`}
              >
                {item.tag}
              </span>
              <h3 className="text-title-lg text-ink relative max-w-[26ch]">{item.title}</h3>
              <p className="text-body-md text-body relative max-w-[44ch]">{item.body}</p>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}

/** "Year at a glance" — the chapter's recurring rhythm, scrubbed horizontally. */
export function YearTimeline({ items }: { items?: TimelineEntry[] }) {
  const rows: TimelineItem[] = (items && items.length > 0 ? items : DEFAULT_TIMELINE).map((item) => ({
    tag: item.tag,
    title: item.title,
    body: item.body,
    tone: item.tone,
  }));
  return (
    <Section tone="soft" className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/[0.03] to-transparent"
      />
      <Container>
        <SectionHeading
          kicker="Year at a glance"
          title="What a year in the chapter looks like"
          sub="No two semesters are identical, but the rhythm repeats: welcome, community, career prep, celebration, and service. Scroll to move through it."
        />
      </Container>
      <ScrollScene length={3} className="mt-6 md:mt-10" stageClassName="pt-16">
        <TimelineTrack items={rows} />
      </ScrollScene>
    </Section>
  );
}
