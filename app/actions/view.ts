"use server";

import { isUuid } from "../lib/board";
import { createPublicClient } from "../lib/supabase/public";

/**
 * 상세 페이지를 열 때 세션당 한 번만 호출된다.
 * 렌더링 중 UPDATE를 피하려고 SECURITY DEFINER RPC로 처리한다.
 */
export async function incrementView(postId: string) {
  if (!isUuid(postId)) return;

  const supabase = createPublicClient();
  const { error } = await supabase.rpc("board_increment_view", {
    p_id: postId,
  });

  if (error) {
    console.error("조회수 증가 실패:", error.message);
  }
}
