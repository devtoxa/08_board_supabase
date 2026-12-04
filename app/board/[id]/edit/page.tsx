import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updatePost } from "../../../actions/post";
import { PostForm } from "../../../components/PostForm";
import { isUuid } from "../../../lib/board";
import { getPost } from "../../../lib/supabase/posts";
import { getIsAdmin } from "../../../lib/supabase/viewer";

export const instant = false;

export const metadata: Metadata = {
  title: "글 수정",
};

export default async function EditPostPage({
  params,
}: PageProps<"/board/[id]/edit">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const post = await getPost(id);
  if (!post) notFound();

  const isAdmin = await getIsAdmin();
  if (post.author_id !== userId && !isAdmin) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8">
      <nav className="mb-3 text-xs text-slate-500">
        <Link
          href={`/board/${post.id}`}
          className="hover:text-slate-800 hover:underline"
        >
          ← 글으로 돌아가기
        </Link>
      </nav>

      <header className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          글 수정
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          제목·내용·첨부파일을 바꿀 수 있습니다.
        </p>
      </header>

      <PostForm
        action={updatePost}
        isAdmin={isAdmin}
        defaultValues={{
          id: post.id,
          category: post.category,
          title: post.title,
          content: post.content,
          attachments: post.attachments,
        }}
      />
    </main>
  );
}
