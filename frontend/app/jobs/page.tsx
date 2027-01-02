import type { Metadata } from "next";

import { JobFolder } from "@/components/job-folder";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { jobs } from "@/lib/jobs";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Jobs | OU SASE",
};

export default function Jobs() {
  return (
    <>
      <SiteNav />
      <main className={styles.main}>
        <h1 className={styles.heading}>Job opportunities</h1>
        <JobFolder jobs={jobs} />
      </main>
      <SiteFooter />
    </>
  );
}
