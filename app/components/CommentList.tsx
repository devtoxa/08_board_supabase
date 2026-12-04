import Image from "next/image";
import { deleteComment } from "../actions/comment";
import { formatDate } from "../lib/board";
import type { CommentRow } from "../lib/supabase/types";
import { ConfirmSubmitButton } from "./ConfirmSubmitButton";

type Props = {
  postId: string;
  comments: CommentRow[];
  currentUserId: string | null;
  postAuthorId: string;
  isAdmin: boolean;
};

export function CommentList({
  postId,
  comments,
  currentUserId,
  postAuthorId,
  isAdmin,
}: Props) {
  if (comments.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        아직 댓글이 없습니다. 첫 댓글을 남겨보세요.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {comments.map((comment) => {
        const canDelete =
          Boolean(currentUserId) &&
          (comment.author_id === currentUserId ||
            postAuthorId === currentUserId ||
            isAdmin);

        return (
          <li key={comment.id} className="flex items-start gap-3 py-4">
            {comment.author_image_url ? (
              <Image
                src={comment.author_image_url}
                alt=""
                width={28}
                height={28}
                className="mt-0.5 h-7 w-7 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-200 text-[11px] font-semibold text-slate-500">
                {comment.author_name.slice(0, 1)}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-900">
                  {comment.author_name}
                </span>
                {comment.author_id === postAuthorId && (
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600">
                    작성자
                  </span>
                )}
                <span className="text-slate-400">
                  {formatDate(comment.created_at, true)}
                </span>

                {canDelete && (
                  <form action={deleteComment} className="ml-auto">
                    <input type="hidden" name="id" value={comment.id} />
                    <input type="hidden" name="postId" value={postId} />
                    <ConfirmSubmitButton
                      message="이 댓글을 삭제할까요?"
                      className="text-[11px] text-slate-400 transition hover:text-red-600"
                    >
                      삭제
                    </ConfirmSubmitButton>
                  </form>
                )}
              </div>

              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {comment.content}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
