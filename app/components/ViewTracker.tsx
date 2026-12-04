"use client";

import { useEffect } from "react";
import { incrementView } from "../actions/view";

/**
 * 같은 세션에서 같은 글을 다시 열어도 조회수는 한 번만 올린다.
 * (Server Component 렌더링 중에는 쓰기 작업을 하지 않는다)
 */
export function ViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `board:viewed:${postId}`;

    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // 시크릿 모드 등 sessionStorage를 쓸 수 없는 환경에서는 그냥 진행
    }

    void incrementView(postId);
  }, [postId]);

  return null;
}
