import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createPost } from "../../actions/post";
import { PostForm } from "../../components/PostForm";
import { getViewer } from "../../lib/supabase/viewer";

export const instant = false;

export const metadata: Metadata = {
  title: "글쓰기",
};

export default async function NewPostPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { isAdmin } = await getViewer();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8">
      <nav className="mb-3 text-xs text-slate-500">
        <Link href="/board" className="hover:text-slate-800 hover:underline">
          ← 목록으로
        </Link>
      </nav>

      <header className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          새 글 쓰기
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          카테고리를 고르고 내용을 작성해 주세요.
        </p>
      </header>

      <PostForm action={createPost} isAdmin={isAdmin} />
    </main>
  );
}
