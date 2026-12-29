/**
 * Public image with a placeholder when there is no URL yet.
 *
 * Photos live on Cloudflare R2 (or any public https URL). The host is not
 * known at build time, so this uses a plain img rather than next/image's
 * remote allow-list. An empty URL keeps the same tile size so layout does
 * not jump while content is still being uploaded.
 */
export function CloudImage({
  src,
  alt,
  width,
  height,
  className = "",
  sizes,
  priority,
}: {
  src?: string | null;
  alt: string;
  width: number;
  height: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{ aspectRatio: `${width} / ${height}` }}
        className={`flex items-center justify-center bg-surface-strong ${className}`}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-6 w-6 text-muted-soft"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="M4 18l5-5 4 4 3-3 4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    // R2 (and pasted) URLs are arbitrary public hosts, so next/image's
    // remotePatterns cannot be enumerated here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      fetchPriority={priority ? "high" : undefined}
    />
  );
}
