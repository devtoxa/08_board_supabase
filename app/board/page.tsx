import type { Metadata } from "next";
import Link from "next/link";
import { CategoryTabs } from "../components/CategoryTabs";
import { Pagination } from "../components/Pagination";
import { PostRow } from "../components/PostRow";
import { SearchBar } from "../components/SearchBar";
import {
  PAGE_SIZE,
  formatDate,
  isCategory,
  sanitizeSearchTerm,
} from "../lib/board";
import { getNotices, getPosts } from "../lib/supabase/posts";

// auth()/searchParams 때문에 요청 시 렌더링된다.
export const instant = false;

export const metadata: Metadata = {
  title: "게시판",
};

export default async function BoardPage({ searchParams }: PageProps<"/board">) {
  const params = await searchParams;

  const category =
    typeof params.category === "string" && isCategory(params.category)
      ? params.category
      : "all";
  const q = sanitizeSearchTerm(
    typeof params.q === "string" ? params.q : "",
  );
  const page = Math.max(1, Number(params.page) || 1);

  const [{ posts, total }, notices] = await Promise.all([
    getPosts({ category, q, page }),
    page === 1 && !q && category !== "notice"
      ? getNotices(5)
      : Promise.resolve([]),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            게시판
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            로그인하고 자유롭게 글을 남겨보세요.
          </p>
        </div>
        <Link
          href="/board/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          글쓰기
        </Link>
      </header>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CategoryTabs current={category} q={q} />
        <SearchBar category={category} q={q} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {notices.length > 0 && (
          <ul className="divide-y divide-slate-100 border-b border-slate-200 bg-slate-50/60">
            {notices.map((notice) => (
              <li key={notice.id}>
                <Link
                  href={`/board/${notice.id}`}
                  className="flex items-center gap-3 px-4 py-3 transition hover:bg-slate-100/60"
                >
                  <span className="shrink-0 rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
                    공지
                  </span>
                  <span className="truncate text-sm font-medium text-slate-800">
                    {notice.title}
                  </span>
                  <span className="ml-auto shrink-0 text-xs text-slate-400">
                    {formatDate(notice.created_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {posts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-slate-500">
              {q
                ? `"${q}" 검색 결과가 없습니다.`
                : "아직 게시글이 없습니다."}
            </p>
            {!q && (
              <p className="mt-1 text-xs text-slate-400">
                첫 번째 글을 남겨보세요.
              </p>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {posts.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </ul>
        )}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        category={category}
        q={q}
      />

      <p className="mt-3 text-center text-xs text-slate-400">
        게시글 {total}개 · {page} / {totalPages} 페이지
      </p>
    </main>
  );
}
