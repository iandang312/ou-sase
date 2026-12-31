import type { StaticImageData } from "next/image";

/** In the order they appear in the filter. */
export const grades = [
  "Freshman",
  "Sophomore",
  "Junior",
  "Senior",
  "Grad student",
] as const;

export type Grade = (typeof grades)[number];

export type Member = {
  name: string;
  major: string;
  grade: Grade;
  /** Shown as a square. Without one, there is a pixel figure instead. */
  photo?: StaticImageData;
  linkedin?: string;
  resume?: string;
};

/** Shown in this order. PLACEHOLDERS, until this comes from a database: the majors and
    grades are made up, except for the first one. */
export const members: Member[] = [
  { name: "Ian Dang", major: "Computer Science", grade: "Senior" },
  { name: "William Nguyen", major: "Mechanical Engineering", grade: "Senior" },
  { name: "Carina Chen", major: "Finance", grade: "Junior" },
  {
    name: "Rishi Patel",
    major: "Management Information Systems",
    grade: "Sophomore",
  },
  { name: "Angela Vu", major: "Biology", grade: "Junior" },
  { name: "Minh Le", major: "Computer Science", grade: "Freshman" },
];
