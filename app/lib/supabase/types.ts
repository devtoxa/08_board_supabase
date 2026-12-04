import type { Category } from "../board";

export type PostRow = {
  id: string;
  category: Category;
  title: string;
  content: string;
  author_id: string;
  author_name: string;
  author_image_url: string | null;
  cover_image_url: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
};

export type AttachmentRow = {
  id: string;
  post_id: string;
  file_name: string;
  file_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type CommentRow = {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  author_image_url: string | null;
  content: string;
  created_at: string;
};

export type PostListItem = {
  id: string;
  category: Category;
  title: string;
  author_name: string;
  author_image_url: string | null;
  cover_image_url: string | null;
  view_count: number;
  created_at: string;
  like_count: number;
  comment_count: number;
};

export type PostDetail = PostRow & {
  attachments: AttachmentRow[];
  like_count: number;
  comment_count: number;
};

export type PostFormValues = {
  id?: string;
  category: Category;
  title: string;
  content: string;
  attachments?: AttachmentRow[];
};
