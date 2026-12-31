"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { grades, type Grade, type Member } from "@/lib/members";
import { linkedinIcon, resumeIcon } from "@/lib/pixel-icons";
import styles from "./member-directory.module.css";

/** A polaroid for every member, in the order given, with filters for their grade and
    major. */
export function MemberDirectory({ members }: { members: Member[] }) {
  const [grade, setGrade] = useState<Grade | "">("");
  const [major, setMajor] = useState("");

  // Everyone keeps their own color, whoever else is showing.
  const cards = members.flatMap((member, i) =>
    (!grade || member.grade === grade) && (!major || member.major === major)
      ? [<Card key={i} member={member} position={i} />]
      : [],
  );
  const majors = [...new Set(members.map((member) => member.major))].sort();

  return (
    <div className={styles.directory}>
      <div className={`page-width ${styles.top}`}>
        <h1 className={styles.heading}>Meet our members</h1>
        <div className={styles.filters}>
          <Filter
            label="Grade"
            all="All grades"
            options={grades}
            value={grade}
            onChange={(value) => setGrade(value as Grade | "")}
          />
          <Filter
            label="Major"
            all="All majors"
            options={majors}
            value={major}
            onChange={setMajor}
          />
        </div>
        <p role="status" className={styles.count}>
          {cards.length} {cards.length === 1 ? "person" : "people"}
        </p>
      </div>
      <div className={styles.photos}>
        {cards.length > 0 ? (
          <ul className={`page-width ${styles.grid}`}>{cards}</ul>
        ) : (
          <div className={`page-width ${styles.grid}`}>
            <div className={`polaroid ${styles.card}`}>
              <div className={styles.picture} />
              <div className={styles.empty}>
                <p className={styles.name}>Nobody here yet</p>
                <button
                  type="button"
                  onClick={() => {
                    setGrade("");
                    setMajor("");
                  }}
                >
                  Show all members
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** A dropdown on a slip of the same paper as the polaroids. */
function Filter({
  label,
  all,
  options,
  value,
  onChange,
}: {
  label: string;
  /** What it says when nothing is picked. */
  all: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={`polaroid ${styles.filter}`}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{all}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <svg aria-hidden viewBox="0 0 9 5" shapeRendering="crispEdges">
        <path d="M0 0h2v1h1v1h1v1h1v-1h1v-1h1v-1h2v1h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-1h-1z" />
      </svg>
    </div>
  );
}

function Card({ member, position }: { member: Member; position: number }) {
  const { name, major, grade, photo, linkedin, resume } = member;
  return (
    <li className={`polaroid ${styles.card}`}>
      <div className={styles.picture} data-color={position % 3}>
        {photo ? (
          <Image
            src={photo}
            alt={name}
            fill
            sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 20rem"
            className="object-cover"
          />
        ) : (
          <Figure />
        )}
      </div>
      <div className={styles.notes}>
        <p className={styles.name}>{name}</p>
        <p className={styles.major}>{major}</p>
        <p className={styles.grade}>{grade}</p>
        <div className={styles.links}>
          {linkedin && (
            <IconLink href={linkedin} label={`${name} on LinkedIn`}>
              <PixelIcon {...linkedinIcon} />
            </IconLink>
          )}
          {resume && (
            <IconLink href={resume} label={`Resume of ${name}`}>
              <PixelIcon {...resumeIcon} />
            </IconLink>
          )}
        </div>
      </div>
    </li>
  );
}

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
    >
      {children}
    </a>
  );
}

function PixelIcon({ size: [width, height], icon }: typeof linkedinIcon) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      fill="currentColor"
      shapeRendering="crispEdges"
    >
      <path d={icon} />
    </svg>
  );
}

/** Head and shoulders, for members without a photo. */
function Figure() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" shapeRendering="crispEdges">
      <path d="M9 5h6v1h1v1h1v6h-1v1h-1v1h-1v2h4v1h2v1h1v1h1v4h-20v-4h1v-1h1v-1h2v-1h4v-2h-1v-1h-1v-1h-1v-6h1v-1h1z" />
    </svg>
  );
}
