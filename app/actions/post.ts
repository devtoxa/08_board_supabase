"use server";

import { auth } from "@clerk/nextjs/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  BUCKET_NAME,
  MAX_ATTACHMENTS,
  isCategory,
  isUuid,
  resolveMimeType,
  safeFileName,
  validateFiles,
  type Category,
} from "../lib/board";
import { createClerkSupabaseClient } from "../lib/supabase/server";
import { checkIsAdmin, getAuthorSnapshot } from "../lib/supabase/viewer";

export type PostFormState = {
  error?: string;
};

const MAX_TITLE = 120;
const MAX_CONTENT = 20000;

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readFiles(formData: FormData): File[] {
  return formData
    .getAll("files")
    .filter((value): value is File => value instanceof File && value.size > 0);
}

type ParsedPost =
  | { error: string }
  | { title: string; content: string; category: Category };

function parsePostInput(formData: FormData): ParsedPost {
  const title = readString(formData, "title").trim();
  const content = readString(formData, "content").trim();
  const category = readString(formData, "category");

  if (!title) return { error: "제목을 입력해 주세요." };
  if (title.length > MAX_TITLE) {
    return { error: `제목은 ${MAX_TITLE}자까지 입력할 수 있습니다.` };
  }
  if (!content) return { error: "내용을 입력해 주세요." };
  if (content.length > MAX_CONTENT) {
    return { error: `내용은 ${MAX_CONTENT}자까지 입력할 수 있습니다.` };
  }
  if (!isCategory(category)) return { error: "카테고리를 선택해 주세요." };

  return { title, content, category };
}

type UploadResult =
  | { ok: true; coverImageUrl: string | null }
  | { ok: false; error: string };

async function uploadFiles(
  supabase: SupabaseClient,
  userId: string,
  postId: string,
  files: File[],
): Promise<UploadResult> {
  const rows: {
    post_id: string;
    file_name: string;
    file_path: string;
    public_url: string;
    mime_type: string;
    size_bytes: number;
  }[] = [];
  const uploadedPaths: string[] = [];
  let coverImageUrl: string | null = null;

  for (const file of files) {
    const path = `${userId}/${postId}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
    const mimeType = resolveMimeType(file);

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, file, { contentType: mimeType, upsert: false });

    if (error) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(BUCKET_NAME).remove(uploadedPaths);
      }
      return { ok: false, error: `첨부파일 업로드 실패: ${error.message}` };
    }

    uploadedPaths.push(path);
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);

    rows.push({
      post_id: postId,
      file_name: file.name,
      file_path: path,
      public_url: data.publicUrl,
      mime_type: mimeType,
      size_bytes: file.size,
    });

    if (!coverImageUrl && mimeType.startsWith("image/")) {
      coverImageUrl = data.publicUrl;
    }
  }

  if (rows.length > 0) {
    const { error } = await supabase.from("board_attachments").insert(rows);
    if (error) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(BUCKET_NAME).remove(uploadedPaths);
      }
      return { ok: false, error: `첨부파일 저장 실패: ${error.message}` };
    }
  }

  return { ok: true, coverImageUrl };
}

export async function createPost(
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const { userId } = await auth();
  if (!userId) return { error: "로그인이 필요합니다." };

  const input = parsePostInput(formData);
  if ("error" in input) return { error: input.error };

  const files = readFiles(formData);
  const fileError = validateFiles(files);
  if (fileError) return { error: fileError };

  const supabase = createClerkSupabaseClient();

  if (input.category === "notice" && !(await checkIsAdmin(supabase))) {
    return { error: "공지는 관리자만 작성할 수 있습니다." };
  }

  const author = await getAuthorSnapshot();
  const { data, error } = await supabase
    .from("board_posts")
    .insert({
      title: input.title,
      content: input.content,
      category: input.category,
      author_id: userId,
      author_name: author.name,
      author_image_url: author.imageUrl,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: `글 저장 실패: ${error?.message ?? "알 수 없는 오류"}` };
  }

  const postId = data.id as string;

  if (files.length > 0) {
    const upload = await uploadFiles(supabase, userId, postId, files);
    if (!upload.ok) {
      // 글만 남고 첨부가 깨지는 상태를 막기 위해 롤백
      await supabase.from("board_posts").delete().eq("id", postId);
      return { error: upload.error };
    }

    if (upload.coverImageUrl) {
      await supabase
        .from("board_posts")
        .update({ cover_image_url: upload.coverImageUrl })
        .eq("id", postId);
    }
  }

  revalidatePath("/board");
  redirect(`/board/${postId}`);
}

export async function updatePost(
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const { userId } = await auth();
  if (!userId) return { error: "로그인이 필요합니다." };

  const id = readString(formData, "id");
  if (!isUuid(id)) return { error: "잘못된 요청입니다." };

  const input = parsePostInput(formData);
  if ("error" in input) return { error: input.error };

  const supabase = createClerkSupabaseClient();
  const { data: post, error: fetchError } = await supabase
    .from("board_posts")
    .select("id, author_id")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) return { error: `글 조회 실패: ${fetchError.message}` };
  if (!post) return { error: "글을 찾을 수 없습니다." };

  const isAdmin = await checkIsAdmin(supabase);
  if (post.author_id !== userId && !isAdmin) {
    return { error: "수정 권한이 없습니다." };
  }
  if (input.category === "notice" && !isAdmin) {
    return { error: "공지는 관리자만 설정할 수 있습니다." };
  }

  const { error } = await supabase
    .from("board_posts")
    .update({
      title: input.title,
      content: input.content,
      category: input.category,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: `수정 실패: ${error.message}` };

  const removeIds = formData
    .getAll("removeAttachmentIds")
    .filter((value): value is string => typeof value === "string" && isUuid(value));

  if (removeIds.length > 0) {
    const { data: toRemove } = await supabase
      .from("board_attachments")
      .select("id, file_path")
      .eq("post_id", id)
      .in("id", removeIds);

    if (toRemove?.length) {
      await supabase.storage
        .from(BUCKET_NAME)
        .remove(toRemove.map((row) => row.file_path));
      await supabase
        .from("board_attachments")
        .delete()
        .in(
          "id",
          toRemove.map((row) => row.id),
        );
    }
  }

  const files = readFiles(formData);
  if (files.length > 0) {
    const fileError = validateFiles(files);
    if (fileError) return { error: fileError };

    const { count } = await supabase
      .from("board_attachments")
      .select("id", { count: "exact", head: true })
      .eq("post_id", id);

    const remaining = MAX_ATTACHMENTS - (count ?? 0);
    if (files.length > remaining) {
      return { error: `첨부파일은 최대 ${MAX_ATTACHMENTS}개까지 가능합니다.` };
    }

    const upload = await uploadFiles(supabase, userId, id, files);
    if (!upload.ok) return { error: upload.error };
  }

  // 대표 이미지(목록 썸네일)를 남아 있는 첫 이미지로 다시 계산
  const { data: attachments } = await supabase
    .from("board_attachments")
    .select("public_url, mime_type")
    .eq("post_id", id)
    .order("created_at", { ascending: true });

  const coverImageUrl =
    attachments?.find((row) => row.mime_type?.startsWith("image/"))?.public_url ??
    null;

  await supabase
    .from("board_posts")
    .update({ cover_image_url: coverImageUrl })
    .eq("id", id);

  revalidatePath("/board");
  revalidatePath(`/board/${id}`);
  redirect(`/board/${id}`);
}

export async function deletePost(formData: FormData) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const id = readString(formData, "id");
  if (!isUuid(id)) redirect("/board");

  const supabase = createClerkSupabaseClient();
  const { data: post } = await supabase
    .from("board_posts")
    .select("id, author_id")
    .eq("id", id)
    .maybeSingle();

  if (!post) redirect("/board");

  const isAdmin = await checkIsAdmin(supabase);
  if (post.author_id !== userId && !isAdmin) {
    throw new Error("삭제 권한이 없습니다.");
  }

  const { data: attachments } = await supabase
    .from("board_attachments")
    .select("file_path")
    .eq("post_id", id);

  const { error } = await supabase.from("board_posts").delete().eq("id", id);
  if (error) throw new Error(`삭제 실패: ${error.message}`);

  if (attachments?.length) {
    const { error: removeError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove(attachments.map((row) => row.file_path));
    if (removeError) {
      console.error("첨부파일 삭제 실패:", removeError.message);
    }
  }

  revalidatePath("/board");
  redirect("/board");
}
