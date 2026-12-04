import Link from "next/link";

type Props = {
  page: number;
  totalPages: number;
  category: string;
  q?: string;
};

function buildHref(page: number, category: string, q?: string): string {
  const params = new URLSearchParams();
  if (category !== "all") params.set("category", category);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/board?${query}` : "/board";
}

function getPageWindow(page: number, totalPages: number): number[] {
  const size = 5;
  let start = Math.max(1, page - Math.floor(size / 2));
  const end = Math.min(totalPages, start + size - 1);
  start = Math.max(1, end - size + 1);

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function Pagination({ page, totalPages, category, q }: Props) {
  if (totalPages <= 1) return null;

  const pages = getPageWindow(page, totalPages);

  return (
    <nav
      aria-label="페이지 이동"
      className="mt-6 flex items-center justify-center gap-1"
    >
      <PageLink
        href={buildHref(Math.max(1, page - 1), category, q)}
        disabled={page === 1}
      >
        이전
      </PageLink>

      {pages.map((value) => (
        <Link
          key={value}
          href={buildHref(value, category, q)}
          aria-current={value === page ? "page" : undefined}
          className={
            value === page
              ? "grid h-8 min-w-8 place-items-center rounded-lg bg-slate-900 px-2 text-xs font-semibold text-white"
              : "grid h-8 min-w-8 place-items-center rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600 transition hover:bg-slate-50"
          }
        >
          {value}
        </Link>
      ))}

      <PageLink
        href={buildHref(Math.min(totalPages, page + 1), category, q)}
        disabled={page === totalPages}
      >
        다음
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  children,
}: {
  href: string;
  disabled: boolean;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span className="grid h-8 place-items-center rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-300">
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className="grid h-8 place-items-center rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600 transition hover:bg-slate-50"
    >
      {children}
    </Link>
  );
}
