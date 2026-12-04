"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { isUuid } from "../lib/board";
import { createClerkSupabaseClient } from "../lib/supabase/server";

export type LikeResult =
  | { liked: boolean; count: number }
  | { error: string };

export async function toggleLike(postId: string): Promise<LikeResult> {
  const { userId } = await auth();
  if (!userId) return { error: "로그인 후 좋아요를 누를 수 있습니다." };
  if (!isUuid(postId)) return { error: "잘못된 요청입니다." };

  const supabase = createClerkSupabaseClient();
  const { data: existing, error: findError } = await supabase
    .from("board_likes")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (findError) return { error: `좋아요 조회 실패: ${findError.message}` };

  if (existing) {
    const { error } = await supabase
      .from("board_likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", userId);
    if (error) return { error: `좋아요 취소 실패: ${error.message}` };
  } else {
    const { error } = await supabase
      .from("board_likes")
      .insert({ post_id: postId, user_id: userId });
    if (error) return { error: `좋아요 실패: ${error.message}` };
  }

  const { count, error: countError } = await supabase
    .from("board_likes")
    .select("*", { count: "exact", head: true })
    .eq("post_id", postId);

  if (countError) return { error: `좋아요 수 조회 실패: ${countError.message}` };

  revalidatePath(`/board/${postId}`);
  revalidatePath("/board");

  return { liked: !existing, count: count ?? 0 };
}
