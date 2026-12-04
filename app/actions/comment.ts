"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUuid } from "../lib/board";
import { createClerkSupabaseClient } from "../lib/supabase/server";
import { getAuthorSnapshot } from "../lib/supabase/viewer";

export type CommentFormState = {
  error?: string;
  ok?: boolean;
};

const MAX_COMMENT = 2000;

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function addComment(
  _prev: CommentFormState,
  formData: FormData,
): Promise<CommentFormState> {
  const { userId } = await auth();
  if (!userId) return { error: "로그인이 필요합니다." };

  const postId = readString(formData, "postId");
  const content = readString(formData, "content").trim();

  if (!isUuid(postId)) return { error: "잘못된 요청입니다." };
  if (!content) return { error: "댓글 내용을 입력해 주세요." };
  if (content.length > MAX_COMMENT) {
    return { error: `댓글은 ${MAX_COMMENT}자까지 입력할 수 있습니다.` };
  }

  const author = await getAuthorSnapshot();
  const supabase = createClerkSupabaseClient();
  const { error } = await supabase.from("board_comments").insert({
    post_id: postId,
    author_id: userId,
    author_name: author.name,
    author_image_url: author.imageUrl,
    content,
  });

  if (error) return { error: `댓글 등록 실패: ${error.message}` };

  revalidatePath(`/board/${postId}`);
  return { ok: true };
}

export async function deleteComment(formData: FormData) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const id = readString(formData, "id");
  const postId = readString(formData, "postId");
  if (!isUuid(id) || !isUuid(postId)) return;

  const supabase = createClerkSupabaseClient();
  const { error } = await supabase.from("board_comments").delete().eq("id", id);
  if (error) throw new Error(`댓글 삭제 실패: ${error.message}`);

  revalidatePath(`/board/${postId}`);
}
