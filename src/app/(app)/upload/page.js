"use client";

import { FileText } from "lucide-react";
import DropZone from "@/components/upload/DropZone";
import UploadStatusIcon from "@/components/upload/UploadStatusIcon";
import Button, { LinkButton } from "@/components/ui/Button";
import { usePendingUploads } from "@/lib/uploads/PendingUploadsContext";

export default function UploadPage() {
  const { uploads, addFiles, runExtraction } = usePendingUploads();

  return (
    <section>
      <DropZone onFiles={addFiles} />

      {uploads.length > 0 && (
        <div className="mt-3 grid gap-2">
          {uploads.map((upload) => (
            <div
              key={upload.key}
              className="animate-fade-in flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-black/8 bg-white px-3 py-2.5 text-sm shadow-sm dark:border-white/10 dark:bg-zinc-900"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-black/5 text-zinc-400 dark:bg-white/10">
                  <FileText size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0 truncate font-medium text-zinc-700 dark:text-zinc-200">
                  {upload.file.name}
                </span>
                <UploadStatusIcon status={upload.status} />
                {upload.duplicate && (
                  <span className="flex-none rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                    Already uploaded
                  </span>
                )}
                {upload.status === "reading" && (
                  <span className="flex-none text-xs text-zinc-500 dark:text-zinc-400">Reading bill...</span>
                )}
              </div>

              {upload.status === "read" && (
                <LinkButton
                  variant="primary"
                  size="sm"
                  href={`/manual?documentId=${upload.document.id}&name=${encodeURIComponent(upload.file.name)}`}
                >
                  Review &amp; save
                </LinkButton>
              )}
              {upload.status === "not-configured" && (
                <LinkButton
                  variant="ghost"
                  size="sm"
                  href={`/manual?documentId=${upload.document.id}&name=${encodeURIComponent(upload.file.name)}`}
                  className="text-sky-600 dark:text-sky-300"
                >
                  Add bill manually
                </LinkButton>
              )}
              {upload.status === "extract-failed" && (
                <div className="flex flex-none items-center gap-2">
                  <span className="text-xs text-red-600 dark:text-red-400">{upload.error}</span>
                  <Button size="sm" onClick={() => runExtraction(upload.key, upload.file, upload.document.id)}>
                    Retry
                  </Button>
                  <LinkButton
                    variant="ghost"
                    size="sm"
                    href={`/manual?documentId=${upload.document.id}&name=${encodeURIComponent(upload.file.name)}`}
                    className="text-sky-600 dark:text-sky-300"
                  >
                    Add manually
                  </LinkButton>
                </div>
              )}
              {upload.status === "error" && (
                <span className="flex-none text-xs text-red-600 dark:text-red-400">{upload.error}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
        Files are saved securely. When a bill finishes reading, open{" "}
        <strong>Review &amp; save</strong> to check the details before they&apos;re recorded.
      </p>
    </section>
  );
}
