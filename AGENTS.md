<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## 게시판 프로젝트 컨텍스트 (사람이 읽는 문서)

Clerk 로그인 + Supabase(Postgres/Storage)로 만든 게시판입니다.
`07_blog_supabase`의 Clerk + Supabase 패턴을 이어받았습니다. 자세한 셋업은 `README.md` 참고.

### 실행 / 검증
```bash
npm run dev                  # http://localhost:3000 -> /board 로 이동
npx tsc --noEmit             # 타입 검사
npm run lint
npm run build
```

- 시작 확인: `/board` 목록 -> 로그인 -> 글쓰기(첨부) -> 상세 -> 좋아요/댓글 -> 본인 글 수정/삭제
- dev 로그: `.next/dev/logs/next-development.log`

### 구조 규칙

- App Router Server Component 우선. 상태/이벤트가 필요한 곳만 `use client`
  (예: `LikeButton`, `CommentForm`, `ViewTracker`, `ConfirmSubmitButton`)
- 쓰기 작업은 `app/actions/*.ts` 의 server action (`'use server'`)
  - `post.ts` 글 CRUD + 첨부 업로드/정리
  - `comment.ts` 댓글 작성/삭제
  - `like.ts` 좋아요 토글
  - `view.ts` 조회수 RPC 호출
- Supabase 접근은 `app/lib/supabase/` 로 모은다
  - 공개 읽기: `createPublicClient()` (anon publishable key)
  - 로그인/쓰기: `createClerkSupabaseClient()` (Clerk 토큰을 accessToken 으로 주입)
  - 관리자/작성자 확인: `app/lib/supabase/viewer.ts`
- 목록/상세 쿼리는 `app/lib/supabase/posts.ts` 에 둔다
- 목록 페이지 크기는 `app/lib/board.ts` 의 `PAGE_SIZE`(현재 5) 하나만 고친다.
  `posts.ts` 의 `.range()` 와 `app/board/page.tsx` 의 총 페이지 계산이 같은 값을 쓴다
- 스타일은 Tailwind 유틸리티 클래스. 공통 값/검증은 `app/lib/board.ts`

### 문서 규칙 (docs)

- 소개 PDF(`docs/08_board_supabase-intro.pdf`)는 `docs/intro.html` 을 Chrome headless 로 인쇄해 만든다.
  PDF 를 직접 편집하지 말고 HTML 을 고친 뒤 다시 인쇄한다 (A4 7페이지 고정)
  `chrome --headless=new --no-pdf-header-footer --print-to-pdf=docs/08_board_supabase-intro.pdf docs/intro.html`
- 생성 전에 각 `.page` 내용이 297mm 를 넘지 않는지 확인한다. 넘치면 PDF 페이지가 밀리거나 잘린다
- 데이터 모델 페이지는 표 대신 ERD 이미지 `docs/screenshots/sql.png`(라이트 테마, 3000×1800)를 쓴다.
  스키마가 바뀌면 `supabase/schema.sql` 을 기준으로 ERD 를 다시 만들어 교체하고 PDF 를 재생성한다

### 보안 규칙 (중요)

- `.env.local` 은 커밋 금지. 필요한 변수는 `.env.example` 로 안내
- service role key(`SUPABASE_SECRET_KEY`)를 브라우저/컴포넌트 코드에 넣지 않는다
- RLS 를 우회하는 service role CRUD 를 기본 구현으로 쓰지 않는다
- 수정/삭제는 서버 액션에서 한 번 더 확인하고, 최종 방어는 RLS
### Supabase 규칙

- **GRANT 가 먼저**, 그 다음 RLS. `permission denied for table` 은 대부분 GRANT 누락
- Clerk 사용자의 식별자는 `auth.uid()` 가 아니라 `auth.jwt() ->> 'sub'`
- 공지 작성/수정, 타인 글 관리자 수정은 `board_is_admin()` (SECURITY DEFINER) 로 판별
- `board_admins` 테이블은 anon/authenticated 에게 SELECT 권한을 주지 않는다
- 버킷 `board-files` 는 Public, 업로드 경로는 `<clerk_sub>/<post_id>/<file>`
- 글 삭제 시 `board_attachments` 행과 Storage 객체를 함께 정리한다
- 조회수는 렌더링 중 UPDATE 대신 `board_increment_view(uuid)` RPC 사용

### Next.js 16 규칙

- 미들웨어는 `middleware.ts` 가 아니라 `proxy.ts`
- `cacheComponents` 가 켜져 있으므로 `cookies()`/`auth()`/`searchParams` 를 쓰는 페이지는
  `export const instant = false` 를 두거나 `<Suspense>` 로 감싼다
  (공통 헤더가 Clerk 인증 상태를 읽어서 루트 레이아웃에도 `instant = false` 가 필요하다)
- `params` / `searchParams` 는 Promise 이므로 `await` 한다 (`PageProps<"...">` 사용)
- Server Action 본문 제한은 1MB 기본. 첨부 업로드를 위해
  `experimental.serverActions.bodySizeLimit` / `experimental.proxyClientMaxBodySize` 를 20mb 로 올려 두었다
- 원격 이미지는 `images.remotePatterns` 에 Supabase 호스트(`.supabase.co`)와 Clerk(`img.clerk.com`)를 등록
- Next API/규칙은 추측하지 말고 `node_modules/next/dist/docs/` 에서 먼저 확인한다

