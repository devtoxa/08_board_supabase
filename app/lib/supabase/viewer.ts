import { auth, currentUser } from "@clerk/nextjs/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClerkSupabaseClient } from "./server";

export type Viewer = {
  userId: string | null;
  name: string | null;
  imageUrl: string | null;
  isAdmin: boolean;
};

/** 이미 만들어진 Clerk 인증 클라이언트로 관리자 여부를 확인한다. */
export async function checkIsAdmin(
  supabase: SupabaseClient,
): Promise<boolean> {
  const { data, error } = await supabase.rpc("board_is_admin");

  if (error) {
    console.error("관리자 확인 실패:", error.message);
    return false;
  }

  return Boolean(data);
}

export async function getIsAdmin(): Promise<boolean> {
  return checkIsAdmin(createClerkSupabaseClient());
}

export async function getViewer(): Promise<Viewer> {
  const { userId } = await auth();

  if (!userId) {
    return { userId: null, name: null, imageUrl: null, isAdmin: false };
  }

  const [user, isAdmin] = await Promise.all([currentUser(), getIsAdmin()]);

  return {
    userId,
    name: user?.fullName ?? user?.username ?? "알 수 없음",
    imageUrl: user?.imageUrl ?? null,
    isAdmin,
  };
}

/** 글/댓글 저장 시점의 작성자 스냅샷 (목록에서 Clerk API 호출을 피한다) */
export async function getAuthorSnapshot() {
  const user = await currentUser();

  return {
    name: user?.fullName ?? user?.username ?? "알 수 없음",
    imageUrl: user?.imageUrl ?? null,
  };
}

export async function isLikedBy(
  postId: string,
  userId: string,
): Promise<boolean> {
  const supabase = createClerkSupabaseClient();
  const { data, error } = await supabase
    .from("board_likes")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("좋아요 여부 확인 실패:", error.message);
    return false;
  }

  return Boolean(data);
}
