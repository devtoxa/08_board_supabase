import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <p className="text-sm font-medium text-slate-400">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        삭제되었거나 주소가 잘못된 페이지입니다.
      </p>
      <Link
        href="/board"
        className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
      >
        게시판으로 돌아가기
      </Link>
    </main>
  );
}
