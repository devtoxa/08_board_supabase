import Image from "next/image";
import Link from "next/link";
import { categoryLabel, formatDate } from "../lib/board";
import type { PostListItem } from "../lib/supabase/types";

const BADGE_STYLES: Record<string, string> = {
  qna: "bg-amber-100 text-amber-700",
  info: "bg-emerald-100 text-emerald-700",
  notice: "bg-red-100 text-red-700",
};

export function PostRow({ post }: { post: PostListItem }) {
  return (
    <li>
      <Link
        href={`/board/${post.id}`}
        className="group flex gap-4 px-4 py-4 transition hover:bg-slate-50"
      >
        {post.cover_image_url && (
          <div className="relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:block">
            <Image
              src={post.cover_image_url}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {post.category !== "free" && (
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                  BADGE_STYLES[post.category] ?? "bg-slate-100 text-slate-600"
                }`}
              >
                {categoryLabel(post.category)}
              </span>
            )}
            <h3 className="truncate text-sm font-medium text-slate-900 group-hover:underline">
              {post.title}
            </h3>
            {post.comment_count > 0 && (
              <span className="shrink-0 text-xs font-medium text-blue-600">
                [{post.comment_count}]
              </span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              {post.author_image_url ? (
                <Image
                  src={post.author_image_url}
                  alt=""
                  width={16}
                  height={16}
                  className="h-4 w-4 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="grid h-4 w-4 place-items-center rounded-full bg-slate-200 text-[9px] font-semibold text-slate-500">
                  {post.author_name.slice(0, 1)}
                </span>
              )}
              {post.author_name}
            </span>
            <span>{formatDate(post.created_at)}</span>
            <span>조회 {post.view_count}</span>
            <span className="text-rose-500">♥ {post.like_count}</span>
          </div>
        </div>
      </Link>
    </li>
  );
}
