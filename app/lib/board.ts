export const CATEGORIES = [
  { value: "free", label: "자유" },
  { value: "qna", label: "질문" },
  { value: "info", label: "정보" },
  { value: "notice", label: "공지" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];

// 목록 한 페이지에 보여줄 게시글 수 (공지 고정 영역은 별도)
export const PAGE_SIZE = 5;
export const MAX_ATTACHMENTS = 3;
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const BUCKET_NAME = "board-files";

export const ACCEPTED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "application/zip",
] as const;

export const ACCEPT_ATTR = ACCEPTED_MIME_TYPES.join(",");

const ALLOWED_EXTENSIONS = [
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "pdf",
  "txt",
  "zip",
] as const;

const EXTENSION_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  pdf: "application/pdf",
  txt: "text/plain",
  zip: "application/zip",
};

/**
 * 브라우저가 file.type 을 비워 보내는 경우가 있어 확장자로 보정한다.
 */
export function resolveMimeType(file: File): string {
  if (file.type) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_MIME[extension] ?? "application/octet-stream";
}

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((category) => category.value === value);
}

export function categoryLabel(value: string): string {
  return CATEGORIES.find((category) => category.value === value)?.label ?? value;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateTimeFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(value: string, withTime = false): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return (withTime ? dateTimeFormatter : dateFormatter).format(date);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isImageMime(mime: string | null | undefined): boolean {
  return typeof mime === "string" && mime.startsWith("image/");
}

/**
 * PostgREST 의 or() 필터 문자열에 사용자 입력을 넣기 전에
 * 필터 구분자(,())와 와일드카드(%, _)를 제거한다.
 */
export function sanitizeSearchTerm(value: string): string {
  return value
    .replace(/[,()%_\\*]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export function isAllowedFile(file: File): boolean {
  if (
    ACCEPTED_MIME_TYPES.includes(
      resolveMimeType(file) as (typeof ACCEPTED_MIME_TYPES)[number],
    )
  ) {
    return true;
  }
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return ALLOWED_EXTENSIONS.includes(
    extension as (typeof ALLOWED_EXTENSIONS)[number],
  );
}

export function validateFiles(files: File[]): string | null {
  if (files.length > MAX_ATTACHMENTS) {
    return `첨부파일은 최대 ${MAX_ATTACHMENTS}개까지 가능합니다.`;
  }
  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) {
      return `"${file.name}" 파일이 5MB를 초과합니다.`;
    }
    if (!isAllowedFile(file)) {
      return `"${file.name}" 파일 형식은 첨부할 수 없습니다. (이미지, PDF, TXT, ZIP만 가능)`;
    }
  }
  return null;
}

export function safeFileName(name: string): string {
  return (
    name
      .normalize("NFKC")
      .replace(/[^\w.\-가-힣]/g, "_")
      .replace(/_+/g, "_")
      .slice(-80) || "file"
  );
}
