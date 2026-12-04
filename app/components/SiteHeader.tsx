import Link from "next/link";
import {
  Show,
  SignInButton,
  SignOutButton,
  UserButton,
} from "@clerk/nextjs";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-5">
        <Link
          href="/board"
          className="flex items-center gap-2 text-sm font-bold tracking-tight text-slate-900"
        >
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-900 text-xs font-bold text-white">
            B
          </span>
          게시판
        </Link>

        <nav className="flex items-center gap-2">
          <Show when="signed-in">
            <Link
              href="/board/new"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
            >
              글쓰기
            </Link>
            <SignOutButton redirectUrl="/board">
              <button
                type="button"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              >
                로그아웃
              </button>
            </SignOutButton>
            <UserButton />
          </Show>

          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700"
              >
                로그인
              </button>
            </SignInButton>
          </Show>
        </nav>
      </div>
    </header>
  );
}
