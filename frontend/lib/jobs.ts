export type Job = {
  company: string;
  role: string;
  location: string;
  /** Where to apply. */
  url: string;
  /** The day it was posted, as YYYY-MM-DD. */
  posted: string;
  /** Left out if it is neither, which puts it under "All jobs" only. */
  kind?: "internship" | "new grad";
};

/** PLACEHOLDERS, until these come from the backend. The companies are real, but the jobs
    are made up. Each one is a company, role, location and age in days. */
const placeholders: [string, string, string, number][] = [
  ["Boeing", "Structural Engineer Intern", "Oklahoma City, OK", 0],
  [
    "Google",
    "Software Engineer Intern, Machine Learning Infrastructure",
    "Mountain View, CA",
    0,
  ],
  ["Valero", "Process Engineer, New Grad", "San Antonio, TX", 0],
  ["Salesforce", "Associate Product Manager Intern", "Remote", 0],
  ["Northrop Grumman", "Systems Engineer Intern", "Oklahoma City, OK", 1],
  ["Amazon", "Hardware Development Engineer Intern", "Austin, TX + 3 more", 1],
  ["JPMorganChase", "Data Analyst, New Grad", "Plano, TX", 1],
  ["SpaceX", "Propulsion Engineer Intern", "Hawthorne, CA", 2],
  ["Phillips 66", "Chemical Engineer Intern", "Bartlesville, OK", 3],
  ["RTX", "Embedded Software Engineer, New Grad", "Tucson, AZ", 3],
  ["Texas Instruments", "Analog Design Engineer Intern", "Dallas, TX", 5],
  ["ExxonMobil", "Environmental Engineer Intern", "Houston, TX", 6],
  ["Lumen", "Network Engineer, New Grad", "Denver, CO", 8],
  ["Coca-Cola", "Supply Chain Analyst Intern", "Atlanta, GA", 9],
  ["Boeing", "Manufacturing Engineer, New Grad", "Tulsa, OK", 9],
  ["Google", "Software Engineer, New Grad", "Austin, TX", 10],
  ["Hobby Lobby", "Web Developer Intern", "Oklahoma City, OK", 11],
  ["Red Bull", "Student Marketeer", "Norman, OK", 12],
  ["RTX", "Systems Engineer Intern", "Tucson, AZ", 12],
  ["ExxonMobil", "Process Safety Engineer, New Grad", "Baytown, TX", 13],
  ["Devon Energy", "Data Science Intern", "Oklahoma City, OK", 14],
  ["Paycom", "Software Developer, New Grad", "Oklahoma City, OK", 15],
  ["Lockheed Martin", "Aerospace Engineer Intern", "Fort Worth, TX", 16],
  ["Microsoft", "Software Engineer Intern", "Redmond, WA", 18],
  ["Tinker AFB", "Electrical Engineer, New Grad", "Oklahoma City, OK", 19],
  ["American Airlines", "Operations Research Intern", "Fort Worth, TX", 21],
  ["Chevron", "Petroleum Engineer Intern", "Houston, TX", 23],
  ["Deloitte", "Technology Consultant, New Grad", "Dallas, TX", 25],
  ["Williams", "Pipeline Engineer Intern", "Tulsa, OK", 28],
  ["Student Affairs", "Peer Tutor", "Norman, OK", 30],
];

function daysAgo(days: number) {
  const now = new Date();
  return new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - days),
  )
    .toISOString()
    .slice(0, 10);
}

export const jobs: Job[] = placeholders.map(
  ([company, role, location, age]) => ({
    company,
    role,
    location,
    url: "https://example.com",
    posted: daysAgo(age),
    kind: role.includes("Intern")
      ? "internship"
      : role.includes("New Grad")
        ? "new grad"
        : undefined,
  }),
);
