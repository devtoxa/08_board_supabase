import Link from "next/link";

type Props = {
  category: string;
  q?: string;
};

export function SearchBar({ category, q }: Props) {
  return (
    <div className="flex items-center gap-2">
      <form
        action="/board"
        method="get"
        className="flex items-center gap-2"
        role="search"
      >
        {category !== "all" && (
          <input type="hidden" name="category" value={category} />
        )}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="제목 또는 내용 검색"
          aria-label="게시글 검색"
          className="w-44 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 sm:w-56"
        />
        <button
          type="submit"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
        >
          검색
        </button>
      </form>

      {q && (
        <Link
          href={category !== "all" ? `/board?category=${category}` : "/board"}
          className="text-xs text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
        >
          초기화
        </Link>
      )}
    </div>
  );
}
