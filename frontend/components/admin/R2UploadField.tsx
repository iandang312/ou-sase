"use client";

/**
 * Upload a public file through the API (Cloudflare R2) or paste an https URL.
 *
 * The API stores the object and returns a public URL. Resume and photo reads
 * are not signed — recruiters open the stored URL directly. Pasting a URL
 * keeps the form usable when R2 is not configured locally.
 */
import { useState } from "react";
import { ApiError, uploadPublicFile } from "@/lib/api";

export function R2UploadField({
  label,
  value,
  onChange,
  accept = "image/*",
  folder,
}: {
  label: string;
  value?: string | null;
  onChange: (url: string | undefined) => void;
  accept?: string;
  /** Storage folder: members, resumes, events, or sponsors. */
  folder: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      onChange(await uploadPublicFile(folder, file));
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.status === 503
            ? "File storage is not configured. Paste a public https URL instead."
            : err.message
          : "Upload failed.";
      setError(message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-caption-strong text-ink">{label}</span>
      <input
        type="file"
        accept={accept}
        disabled={uploading}
        aria-label={`Upload ${label}`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
        className="text-body-sm"
      />
      <input
        type="url"
        placeholder="https://"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || undefined)}
        aria-label={`${label} public URL`}
        className="border-hairline text-body-md rounded-md border px-3 py-2"
      />
      <p className="text-caption text-muted">
        Upload a file, or paste a public https URL. The link is visible without signing in.
      </p>
      {uploading ? <p className="text-caption text-muted">Uploading…</p> : null}
      {error ? <p className="text-negative text-caption">{error}</p> : null}
      {value ? (
        <p className="text-caption text-muted break-all">
          Current: {value}{" "}
          <button type="button" className="text-negative underline" onClick={() => onChange(undefined)}>
            clear
          </button>
        </p>
      ) : null}
    </div>
  );
}
