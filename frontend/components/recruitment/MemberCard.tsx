import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CloudImage } from "@/components/site/CloudImage";
import { CLASSIFICATION_BADGE_TONE } from "@/components/recruitment/classificationStyles";
import { SEEKING_BADGE_TONE } from "@/components/recruitment/seekingStyles";
import { safeHttpUrl } from "@/lib/safeUrl";
import type { Member } from "@/lib/types";

/** Footer links get a soft pastel-blue pill on hover/focus so they read as targets. */
const FOOTER_LINK_CLASS =
  "text-brand-ink -mx-2 -my-1 inline-flex items-center gap-1.5 rounded-pill px-2 py-1 font-semibold transition-colors duration-150 hover:bg-pastel-blue-soft focus-visible:bg-pastel-blue-soft";

/** Small inline icons so the footer links scan as targets, not just text. */
function DocumentIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M4 1.5h5.5L12.5 4.5V14a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V2a.5.5 0 0 1 .5-.5Z" strokeLinejoin="round" />
      <path d="M9.5 1.5V4.5H12.5" strokeLinejoin="round" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M6.5 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14h8a1.5 1.5 0 0 0 1.5-1.5V9.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 2H14v4.5M14 2 7.5 8.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * One recruiter-facing profile card. Rendered as a list item by the caller.
 *
 * Scan order: name -> major/year -> seeking -> public links. Photo and resume
 * are public https URLs. Profiles do not include a bio or a skills list.
 */
export function MemberCard({ member }: { member: Member }) {
  const fullName = `${member.firstName} ${member.lastName}`;
  const resume = safeHttpUrl(member.resumeUrl);
  // Render-time guard (defense in depth — the form also normalizes on
  // save): relative or non-http(s) values never become an href.
  const linkedin = safeHttpUrl(member.linkedinUrl);
  const github = safeHttpUrl(member.githubUrl);
  const portfolio = safeHttpUrl(member.portfolioUrl);

  return (
    <Card
      interactive
      className="group flex h-full flex-col gap-3 transition-transform duration-200 ease-out hover:-translate-y-1 focus-within:-translate-y-1"
    >
      <div className="flex items-start gap-4">
        <CloudImage
          src={member.photoUrl}
          alt={`Photo of ${fullName}`}
          width={64}
          height={64}
          className="border-hairline h-16 w-16 shrink-0 rounded-full border object-cover"
        />
        <div className="min-w-0">
          <h3 className="text-title-sm text-ink truncate">{fullName}</h3>
          <p className="text-body-sm text-body truncate">{member.major}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-caption text-muted">
            <Badge tone={CLASSIFICATION_BADGE_TONE[member.classification]}>
              {member.classification}
            </Badge>
            <span className="font-mono text-muted">Class of {member.gradYear}</span>
          </p>
        </div>
      </div>

      {member.seeking.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label={`${fullName} is seeking`}>
          {member.seeking.map((s) => (
            <li key={s}>
              <Badge tone={SEEKING_BADGE_TONE[s]}>{s}</Badge>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-body-sm">
        {resume ? (
          <a
            href={resume}
            target="_blank"
            rel="noopener noreferrer"
            className={FOOTER_LINK_CLASS}
          >
            <DocumentIcon />
            Resume
          </a>
        ) : (
          <span className="text-muted-soft inline-flex items-center gap-1.5" aria-disabled="true">
            <DocumentIcon />
            Resume not shared
          </span>
        )}
        {linkedin ? (
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={FOOTER_LINK_CLASS}
          >
            <ExternalLinkIcon />
            LinkedIn
          </a>
        ) : null}
        {github ? (
          <a
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            className={FOOTER_LINK_CLASS}
          >
            <ExternalLinkIcon />
            GitHub
          </a>
        ) : null}
        {portfolio ? (
          <a
            href={portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className={FOOTER_LINK_CLASS}
          >
            <ExternalLinkIcon />
            Portfolio
          </a>
        ) : null}
      </div>
    </Card>
  );
}
