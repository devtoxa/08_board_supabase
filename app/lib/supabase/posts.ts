import { PAGE_SIZE } from "../board";
import { createPublicClient } from "./public";
import type {
  AttachmentRow,
  CommentRow,
  PostDetail,
  PostListItem,
  PostRow,
} from "./types";

type CountRow = { count: number }[] | null;

type ListRow = Pick<
  PostRow,
  | "id"
  | "category"
  | "title"
  | "author_name"
  | "author_image_url"
  | "cover_image_url"
  | "view_count"
  | "created_at"
> & {
  board_likes?: CountRow;
  board_comments?: CountRow;
};

type DetailRow = PostRow & {
  board_likes?: CountRow;
  board_comments?: CountRow;
  board_attachments?: AttachmentRow[] | null;
};

function countOf(rows: CountRow | undefined): number {
  return Number(rows?.[0]?.count ?? 0);
}

/**
 * 클라이언트가 페이지를 떠나면 진행 중인 Supabase 요청이 abort 된다.
 * 이때는 에러 오버레이/로그를 만들지 않고 빈 결과로 처리한다.
 */
function isAbortError(error: { message?: string } | null): boolean {
  return Boolean(error?.message?.toLowerCase().includes("aborted"));
}

function mapListItem(row: ListRow): PostListItem {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    author_name: row.author_name,
    author_image_url: row.author_image_url,
    cover_image_url: row.cover_image_url,
    view_count: row.view_count,
    created_at: row.created_at,
    like_count: countOf(row.board_likes),
    comment_count: countOf(row.board_comments),
  };
}

const LIST_COLUMNS =
  "id, category, title, author_name, author_image_url, cover_image_url, view_count, created_at, board_likes(count), board_comments(count)";

export type PostListParams = {
  category?: string;
  q?: string;
  page?: number;
};

export async function getPosts({
  category = "all",
  q = "",
  page = 1,
}: PostListParams): Promise<{
  posts: PostListItem[];
  total: number;
  page: number;
}> {
  const supabase = createPublicClient();
  const currentPage = Math.max(1, Math.floor(page) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("board_posts")
    .select(LIST_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (category === "notice") {
    query = query.eq("category", "notice");
  } else {
    // 공지는 목록 상단에 따로 고정해서 보여준다.
    query = query.neq("category", "notice");
    if (category && category !== "all") {
      query = query.eq("category", category);
    }
  }

  if (q) {
    query = query.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
  }

  const { data, error, count } = await query;

  if (error) {
    if (isAbortError(error)) {
      return { posts: [], total: 0, page: currentPage };
    }
    throw new Error(`글 목록 조회 실패: ${error.message}`);
  }

  return {
    posts: ((data ?? []) as ListRow[]).map(mapListItem),
    total: count ?? 0,
    page: currentPage,
  };
}

export type NoticeItem = {
  id: string;
  title: string;
  created_at: string;
};

export async function getNotices(limit = 5): Promise<NoticeItem[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("board_posts")
    .select("id, title, created_at")
    .eq("category", "notice")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    if (isAbortError(error)) return [];
    throw new Error(`공지 조회 실패: ${error.message}`);
  }

  return (data ?? []) as NoticeItem[];
}

export async function getPost(id: string): Promise<PostDetail | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("board_posts")
    .select("*, board_attachments(*), board_likes(count), board_comments(count)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (isAbortError(error)) return null;
    throw new Error(`글 조회 실패: ${error.message}`);
  }
  if (!data) return null;

  const row = data as DetailRow;
  const attachments = (row.board_attachments ?? []).sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );

  return {
    id: row.id,
    category: row.category,
    title: row.title,
    content: row.content,
    author_id: row.author_id,
    author_name: row.author_name,
    author_image_url: row.author_image_url,
    cover_image_url: row.cover_image_url,
    view_count: row.view_count,
    created_at: row.created_at,
    updated_at: row.updated_at,
    attachments,
    like_count: countOf(row.board_likes),
    comment_count: countOf(row.board_comments),
  };
}

export async function getPostTitle(id: string): Promise<string | null> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("board_posts")
    .select("title")
    .eq("id", id)
    .maybeSingle();

  return data?.title ?? null;
}

export async function getComments(postId: string): Promise<CommentRow[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("board_comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) {
    if (isAbortError(error)) return [];
    throw new Error(`댓글 조회 실패: ${error.message}`);
  }

  return (data ?? []) as CommentRow[];
}
