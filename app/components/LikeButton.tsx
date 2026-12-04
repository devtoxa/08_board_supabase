"use client";

import { useState, useTransition } from "react";
import { toggleLike } from "../actions/like";

type Props = {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  signedIn: boolean;
};

export function LikeButton({
  postId,
  initialLiked,
  initialCount,
  signedIn,
}: Props) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!signedIn) {
      setError("로그인 후 좋아요를 누를 수 있습니다.");
      return;
    }

    setError(null);
    const next = !liked;

    // 낙관적 업데이트 (실패하면 되돌린다)
    setLiked(next);
    setCount((current) => Math.max(0, current + (next ? 1 : -1)));

    startTransition(async () => {
      const result = await toggleLike(postId);

      if ("error" in result) {
        setLiked(!next);
        setCount((current) => Math.max(0, current + (next ? -1 : 1)));
        setError(result.error);
        return;
      }

      setLiked(result.liked);
      setCount(result.count);
    });
  }

  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-pressed={liked}
        className={
          liked
            ? "inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-600 transition disabled:opacity-60"
            : "inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:text-rose-500 disabled:opacity-60"
        }
      >
        <span aria-hidden className="text-base leading-none">
          ♥
        </span>
        좋아요 <span className="tabular-nums">{count}</span>
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
