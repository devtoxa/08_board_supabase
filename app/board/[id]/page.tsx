import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePost } from "../../actions/post";
import { AttachmentList } from "../../components/AttachmentList";
import { CommentForm } from "../../components/CommentForm";
import { CommentList } from "../../components/CommentList";
import { ConfirmSubmitButton } from "../../components/ConfirmSubmitButton";
import { LikeButton } from "../../components/LikeButton";
import { ViewTracker } from "../../components/ViewTracker";
import { categoryLabel, formatDate, isUuid } from "../../lib/board";
import {
  getComments,
  getPost,
  getPostTitle,
} from "../../lib/supabase/posts";
import { getIsAdmin, isLikedBy } from "../../lib/supabase/viewer";

export const instant = false;

const BADGE_STYLES: Record<string, string> = {
  free: "bg-slate-100 text-slate-600",
  qna: "bg-amber-100 text-amber-700",
  info: "bg-emerald-100 text-emerald-700",
  notice: "bg-red-100 text-red-700",
};

export async function generateMetadata({
  params,
}: PageProps<"/board/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return { title: "글을 찾을 수 없습니다" };

  const title = await getPostTitle(id).catch(() => null);
  return { title: title ?? "글을 찾을 수 없습니다" };
}

export default async function PostDetailPage({
  params,
}: PageProps<"/board/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const post = await getPost(id);
  if (!post) notFound();

  const { userId } = await auth();
  const [comments, liked, isAdmin] = await Promise.all([
    getComments(id),
    userId ? isLikedBy(id, userId) : Promise.resolve(false),
    userId ? getIsAdmin() : Promise.resolve(false),
  ]);

  const canManagePost =
    Boolean(userId) && (post.author_id === userId || isAdmin);
  const edited = post.updated_at !== post.created_at;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8">
      <ViewTracker postId={post.id} />

      <nav className="mb-3 text-xs text-slate-500">
        <Link href="/board" className="hover:text-slate-800 hover:underline">
          ← 목록으로
        </Link>
      </nav>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <span
            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
              BADGE_STYLES[post.category] ?? "bg-slate-100 text-slate-600"
            }`}
          >
            {categoryLabel(post.category)}
          </span>
          {edited && <span className="text-xs text-slate-400">수정됨</span>}
        </div>

        <h1 className="mt-2 text-2xl font-bold leading-9 tracking-tight text-slate-900">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            {post.author_image_url ? (
              <Image
                src={post.author_image_url}
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-200 text-sm font-semibold text-slate-500">
                {post.author_name.slice(0, 1)}
              </span>
            )}
            <div>
              <p className="text-sm font-medium text-slate-900">
                {post.author_name}
              </p>
              <p className="text-xs text-slate-400">
                {formatDate(post.created_at, true)} · 조회 {post.view_count}
              </p>
            </div>
          </div>

          {canManagePost && (
            <div className="flex items-center gap-2">
              <Link
                href={`/board/${post.id}/edit`}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                수정
              </Link>
              <form action={deletePost}>
                <input type="hidden" name="id" value={post.id} />
                <ConfirmSubmitButton
                  message="이 글을 삭제할까요? 첨부파일도 함께 삭제됩니다."
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                >
                  삭제
                </ConfirmSubmitButton>
              </form>
            </div>
          )}
        </div>

        {post.attachments.length > 0 && (
          <div className="mt-5">
            <AttachmentList attachments={post.attachments} />
          </div>
        )}

        <div className="mt-6 whitespace-pre-wrap text-[15px] leading-7 text-slate-800">
          {post.content}
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 border-t border-slate-100 pt-6">
          <LikeButton
            postId={post.id}
            initialLiked={liked}
            initialCount={post.like_count}
            signedIn={Boolean(userId)}
          />
          <p className="text-xs text-slate-400">
            댓글 {comments.length}개
          </p>
        </div>
      </article>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          댓글 <span className="text-slate-400">{comments.length}</span>
        </h2>

        <div className="mt-4">
          {userId ? (
            <CommentForm postId={post.id} />
          ) : (
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
              로그인 후 댓글을 작성할 수 있습니다.
            </p>
          )}
        </div>

        <div className="mt-2">
          <CommentList
            postId={post.id}
            comments={comments}
            currentUserId={userId}
            postAuthorId={post.author_id}
            isAdmin={isAdmin}
          />
        </div>
      </section>
    </main>
  );
}
