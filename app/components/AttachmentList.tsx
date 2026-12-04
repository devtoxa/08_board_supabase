import Image from "next/image";
import { formatFileSize, isImageMime } from "../lib/board";
import type { AttachmentRow } from "../lib/supabase/types";

export function AttachmentList({
  attachments,
}: {
  attachments: AttachmentRow[];
}) {
  if (attachments.length === 0) return null;

  const images = attachments.filter((file) => isImageMime(file.mime_type));
  const files = attachments.filter((file) => !isImageMime(file.mime_type));

  return (
    <div className="space-y-3">
      {images.map((file, index) => (
        <a
          key={file.id}
          href={file.public_url}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
        >
          <div className="relative h-64 w-full sm:h-80">
            <Image
              src={file.public_url}
              alt={file.file_name}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              loading={index === 0 ? "eager" : "lazy"}
              className="object-contain"
            />
          </div>
        </a>
      ))}

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file) => (
            <li key={file.id}>
              <a
                href={file.public_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm transition hover:bg-slate-50"
              >
                <span className="truncate font-medium text-slate-700">
                  📎 {file.file_name}
                </span>
                <span className="shrink-0 text-xs text-slate-400">
                  {formatFileSize(file.size_bytes)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
