import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { SponsorTv } from "@/components/sponsor-tv";
import { sponsors } from "@/lib/sponsors";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Sponsor | OU SASE",
};

// The same three as under "All sponsors get access to" in the sponsorship packet.
const benefits = [
  {
    title: "Campus Ambassadors",
    text: "Our students promote your company across campus.",
  },
  {
    title: "Direct Talent Access",
    text: "Pipeline our members into your company's early career roles.",
  },
  {
    title: "Member Project Program",
    text: "Hand a backlogged project to one of our student engineering teams.",
  },
];

export default function Sponsor() {
  return (
    <>
      <SiteNav />
      <main className={styles.main}>
        <div className={styles.top}>
          <h1 className={styles.title}>Thank you to our past sponsors</h1>
          <h2 className={styles.subtitle}>
            Your support has helped launch the next generation of scientists and
            engineers
          </h2>
        </div>
        <SponsorTv logos={sponsors} />
        <section className={styles.interested}>
          <h2 className={styles.heading}>Interested in sponsoring?</h2>
          <p className={styles.results}>
            <span className="text-primary">85%</span> of our active members
            landed internships, jobs or med school. Attendance has nearly
            doubled since 2023, and our social media got{" "}
            <span className="text-accent">700k+</span> interactions in 2026.
          </p>
          <p className={styles.intro}>Every sponsor gets:</p>
          <ul className={styles.benefits}>
            {benefits.map(({ title, text }) => (
              <li key={title} className={styles.benefit}>
                <h3 className={styles.benefitTitle}>{title}</h3>
                <p className={styles.benefitText}>{text}</p>
              </li>
            ))}
          </ul>
          {/* For next year's packet, replace the file in public/ and keep its name. */}
          <p className={styles.packet}>
            Find out more here:
            <a
              href="/sponsorship-packet.pdf"
              target="_blank"
              className="mx-auto block w-fit underline underline-offset-4 transition-colors hover:text-link"
            >
              View our sponsorship packet (PDF)
            </a>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
