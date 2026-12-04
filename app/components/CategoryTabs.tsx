import Link from "next/link";
import { CATEGORIES } from "../lib/board";

type Props = {
  current: string;
  q?: string;
};

function buildHref(category: string, q?: string): string {
  const params = new URLSearchParams();
  if (category !== "all") params.set("category", category);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `/board?${query}` : "/board";
}

export function CategoryTabs({ current, q }: Props) {
  const items = [
    { value: "all", label: "전체" },
    ...CATEGORIES.map((category) => ({
      value: category.value,
      label: category.label,
    })),
  ];

  return (
    <nav className="flex flex-wrap items-center gap-1.5">
      {items.map((item) => {
        const active = current === item.value;
        return (
          <Link
            key={item.value}
            href={buildHref(item.value, q)}
            className={
              active
                ? "rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                : "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
