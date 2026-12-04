"use client";

import { useActionState, useEffect, useRef } from "react";
import { addComment, type CommentFormState } from "../actions/comment";

export function CommentForm({ postId }: { postId: string }) {
  const [state, formAction, pending] = useActionState<
    CommentFormState,
    FormData
  >(addComment, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="postId" value={postId} />

      {state.error && (
        <p role="alert" className="text-xs text-red-600">
          {state.error}
        </p>
      )}

      <textarea
        name="content"
        rows={3}
        maxLength={2000}
        required
        placeholder="댓글을 입력하세요 (2000자까지)"
        className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
        >
          {pending ? "등록 중..." : "댓글 등록"}
        </button>
      </div>
    </form>
  );
}
