# 게시판 — Next.js 16 · Clerk · Supabase

Clerk로 로그인하고 Supabase(Postgres + Storage)에 글·댓글·첨부파일을 저장하는 게시판입니다.
`07_blog_supabase`의 Clerk + Supabase 패턴을 이어받아, 게시판에 필요한 기능(카테고리, 공지, 검색,
페이지네이션, 조회수, 좋아요, 댓글, 첨부파일)을 추가했습니다.

![게시판 목록](docs/screenshots/01-board.jpeg)

| 상세 | 글쓰기 |
| --- | --- |
| ![상세](docs/screenshots/02-post.jpeg) | ![글쓰기](docs/screenshots/03-write.jpeg) |

📄 **[프로젝트 소개 PDF (7페이지)](docs/08_board_supabase-intro.pdf)**

## 기능

- Clerk 로그인 / 로그아웃 (모달 로그인, `UserButton`)
- 글 작성 / 목록 / 상세 / 수정 / 삭제 (본인 글만, 공지는 관리자만)
- 카테고리: 자유 · 질문 · 정보 · 공지
- 목록: 카테고리 탭, 제목+내용 검색, 페이지네이션(페이지당 5개), 공지 상단 고정
- 첨부파일: 이미지 · PDF · TXT · ZIP, 파일당 5MB, 최대 3개
- 조회수(세션당 1회), 좋아요 토글, 댓글 작성/삭제
- RLS로 본인 글/댓글만 수정·삭제 (UI + 서버 액션 + RLS 3중 방어)

## 기술 선택

| 구분 | 사용 |
| --- | --- |
| 프레임워크 | Next.js 16.5 (App Router, Turbopack, `cacheComponents`) |
| UI | React 19, Tailwind CSS 4 |
| 인증 | Clerk 7 (`@clerk/nextjs`) |
| DB / Storage | Supabase (`@supabase/supabase-js`) |
| 언어 | TypeScript |

## 라우트

```
/                     -> /board 로 redirect
/board                목록 (카테고리/검색/페이지)
/board/[id]           상세 (첨부/좋아요/댓글)
/board/new            글쓰기 (로그인 필요)
/board/[id]/edit      수정 (본인/관리자)
/sign-in, /sign-up    Clerk
```

## 배포

- Production: <https://08boardsupabase.vercel.app>
- Vercel 프로젝트: `08_board_supabase` (Louis' projects)
- Vercel 환경변수: Production / Preview 에 `.env.local` 과 동일한 8개 값 등록
- `master` 브랜치에 push하면 자동으로 Production 배포됩니다.
- GitHub: <https://github.com/devtoxa/08_board_supabase>

## 문서

| 파일 | 내용 |
| --- | --- |
| `docs/08_board_supabase-intro.pdf` | 프로젝트 소개 PDF (A4 7페이지) |
| `docs/intro.html` | PDF 원본 HTML (인쇄용 A4 레이아웃, 데이터 모델 페이지는 ERD 이미지) |
| `docs/screenshots/sql.png` | ERD — 테이블 5개와 1:N 관계 (라이트 테마, 3000×1800) |
| `docs/screenshots/*.jpeg` | 게시판 목록 · 상세 · 글쓰기 화면 캡처 |

PDF는 `docs/intro.html`을 Chrome headless로 인쇄해 만든다. ERD는 `supabase/schema.sql`을 기준으로
다시 그려 `docs/screenshots/sql.png`를 교체한 뒤 PDF를 재생성한다.

## 시작하기

```bash
npm install
cp .env.example .env.local   # 값을 채운다
npm run dev                  # http://localhost:3000
```

## Supabase 준비

### 1) 프로젝트 생성

새 프로젝트를 만든 뒤 **Project Settings > API Keys** 에서 값을 확인한다.

```env
NEXT_PUBLIC_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

### 2) 스키마 실행

`supabase/schema.sql` 전체를 **SQL Editor** 에 붙여넣고 실행한다.
다음이 한 번에 만들어진다.

- `board_posts`, `board_comments`, `board_likes`, `board_attachments`, `board_admins`
- GRANT (anon/authenticated)
- RLS 정책 (공지/본인 글/본인 댓글/좋아요/첨부)
- `board_is_admin()`, `board_increment_view(uuid)` 함수
- Storage 버킷 `board-files` (Public, 5MB) + 정책

### 3) Clerk 연동 (Third-party auth)

Supabase Dashboard > **Authentication > Third-party auth** 에서 Clerk를 추가한다.

- Issuer: `https://<your-clerk-domain>.clerk.accounts.dev`
- Clerk의 **Sessions > Customize session token** 에 아래 claim 추가

```json
{ "role": "authenticated" }
```

이 claim이 없으면 Supabase가 요청을 `anon`으로 처리해
`permission denied` / `row-level security policy` 오류가 난다.

### 4) 관리자 등록

Clerk Dashboard > **Users** 에서 본인 **User ID**(`user_xxx`)를 복사한 뒤 SQL Editor에서 실행한다.

```sql
insert into public.board_admins (user_id)
values ('user_xxxxxxxxxxxxxxxx')
on conflict (user_id) do nothing;
```

관리자만 `공지` 카테고리를 작성할 수 있고, 다른 사람의 글도 관리할 수 있다.

## 환경 변수

`.env.example` 참고. `.env.local` 은 커밋하지 않는다.

| 이름 | 노출 | 설명 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 공개 | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 공개 | anon(publishable) key |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | 공개 | Clerk publishable key |
| `CLERK_SECRET_KEY` | 서버 | Clerk secret key |

## 프로젝트 구조

```
app/
  layout.tsx                 # ClerkProvider + 공통 헤더
  page.tsx                   # / -> /board
  board/
    page.tsx                 # 목록
    loading.tsx
    new/page.tsx             # 글쓰기
    [id]/page.tsx            # 상세
    [id]/edit/page.tsx       # 수정
  actions/
    post.ts                  # 글 CRUD + 첨부 업로드/정리
    comment.ts               # 댓글 작성/삭제
    like.ts                  # 좋아요 토글
    view.ts                  # 조회수 RPC
  components/                # 헤더, 목록 행, 페이지네이션, 폼, 좋아요, 댓글 등
  lib/
    board.ts                 # 카테고리/페이지 크기/검증/포맷
    supabase/
      public.ts              # anon 읽기 클라이언트
      server.ts              # Clerk 토큰 주입 클라이언트
      posts.ts               # 목록/상세/댓글 조회
      viewer.ts              # 로그인 사용자/관리자 확인
      types.ts               # DB row 타입
proxy.ts                     # Clerk 미들웨어 (Next 16)
supabase/schema.sql          # 테이블 + GRANT + RLS + Storage
```

## 보안 설계

- 글/댓글/좋아요/첨부 모두 **RLS 활성화**
- 쓰기 요청은 Clerk 세션 토큰을 실은 Supabase 클라이언트로만 수행
- 공지 작성, 타인 글 관리자 수정은 `board_is_admin()` (SECURITY DEFINER)로 판별
- `board_admins` 는 anon/authenticated 에게 SELECT 권한을 주지 않음
- 글 삭제 시 DB 행(cascade)과 Storage 객체를 함께 정리
- service role key는 사용하지 않는다 (서버 액션에서도)

> 첨부 버킷 `board-files` 는 Public 입니다. URL을 아는 사람은 누구나 다운로드할 수 있으므로,
> 비공개 첨부가 필요하면 private 버킷 + signed URL 방식으로 바꿔야 합니다.

## 트러블슈팅

| 증상 | 확인 | 해결 |
| --- | --- | --- |
| `permission denied for table board_posts` | GRANT 누락 / role이 `anon` | `schema.sql`의 GRANT 재실행, Clerk 토큰 `role: authenticated` 확인 |
| `new row violates row-level security policy` | 정책 없음 / `sub` 불일치 | 해당 테이블 정책 확인, Clerk User ID와 `author_id` 비교 |
| `Bucket not found` | 버킷 생성 실패 | `storage.buckets`에 `board-files`가 있는지 확인 |
| 이미지가 깨짐 | 버킷 private / remotePatterns | 버킷 Public, `next.config.ts`의 Supabase 호스트 확인 |
| `Body exceeded 1mb limit` | Server Action 제한 | `next.config.ts`의 `serverActions.bodySizeLimit` 확인 |
| `Blocking Route` 경고 | `auth()`/`searchParams` 사용 페이지 | `export const instant = false` 또는 `<Suspense>` |
| 로그인 후에도 글쓰기 버튼이 안 보임 | Clerk 환경 변수 | `.env.local`의 Clerk 키와 `proxy.ts` 확인 |

## 검증 체크리스트

- [ ] 비로그인 상태로 목록/상세 조회
- [ ] 로그인 후 글 작성 (첨부 포함)
- [ ] 다른 계정으로 로그인해 타인 글 수정/삭제 버튼이 안 보이는지
- [ ] 관리자 계정으로 공지 작성
- [ ] 검색/카테고리/페이지 이동
- [ ] 좋아요 토글, 댓글 작성/삭제
- [ ] 글 삭제 후 Storage에 파일이 남지 않는지

```bash
npx tsc --noEmit
npm run lint
npm run build
```
