-- ============================================================================
-- 08_board_supabase / Supabase schema
--
-- 사용법
--   1) Supabase Dashboard > SQL Editor
--   2) 이 파일 전체를 붙여넣고 Run
--   3) 마지막의 "관리자 등록" 예시에서 본인 Clerk User ID 로 한 줄 실행
--
-- 여러 번 실행해도 안전하도록 작성했습니다.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. 테이블
-- ----------------------------------------------------------------------------

-- 관리자 명단 (Clerk user_xxx). RLS 정책은 board_is_admin() 함수로만 확인한다.
create table if not exists public.board_admins (
  user_id text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.board_posts (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'free'
    check (category in ('free', 'qna', 'info', 'notice')),
  title text not null check (char_length(title) between 1 and 120),
  content text not null check (char_length(content) between 1 and 20000),
  author_id text not null,
  author_name text not null,
  author_image_url text,
  cover_image_url text,
  view_count integer not null default 0 check (view_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.board_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.board_posts (id) on delete cascade,
  author_id text not null,
  author_name text not null,
  author_image_url text,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.board_likes (
  post_id uuid not null references public.board_posts (id) on delete cascade,
  user_id text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.board_attachments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.board_posts (id) on delete cascade,
  file_name text not null,
  file_path text not null,
  public_url text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now()
);

create index if not exists board_posts_created_at_idx
  on public.board_posts (created_at desc);
create index if not exists board_posts_category_created_at_idx
  on public.board_posts (category, created_at desc);
create index if not exists board_comments_post_id_idx
  on public.board_comments (post_id, created_at);
create index if not exists board_likes_post_id_idx
  on public.board_likes (post_id);
create index if not exists board_attachments_post_id_idx
  on public.board_attachments (post_id);

-- ----------------------------------------------------------------------------
-- 2. 함수
-- ----------------------------------------------------------------------------

-- RLS 안에서 관리자 여부를 확인한다. board_admins 는 직접 SELECT 권한을 주지 않는다.
create or replace function public.board_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.board_admins
    where user_id = (auth.jwt() ->> 'sub')
  );
$$;

-- 조회수 증가 (렌더링 중 UPDATE를 피하기 위한 RPC)
create or replace function public.board_increment_view(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.board_posts
     set view_count = view_count + 1
   where id = p_id;
$$;

revoke all on function public.board_is_admin() from public;
revoke all on function public.board_increment_view(uuid) from public;
grant execute on function public.board_is_admin() to anon, authenticated;
grant execute on function public.board_increment_view(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. GRANT (RLS 정책보다 먼저!)
--    Supabase 프로젝트 생성 시 "Grant API access automatically"를 꺼 두었다면 필수
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.board_posts to anon, authenticated;
grant select on public.board_comments to anon, authenticated;
grant select on public.board_likes to anon, authenticated;
grant select on public.board_attachments to anon, authenticated;

grant insert, update, delete on public.board_posts to authenticated;
grant insert, delete on public.board_comments to authenticated;
grant insert, delete on public.board_likes to authenticated;
grant insert, delete on public.board_attachments to authenticated;

-- board_admins 는 anon/authenticated 에게 직접 권한을 주지 않는다.
-- (board_is_admin() SECURITY DEFINER 함수만 접근)

-- ----------------------------------------------------------------------------
-- 4. RLS 정책
-- ----------------------------------------------------------------------------

alter table public.board_admins enable row level security;
-- 정책 없음 = service_role / SECURITY DEFINER 만 접근 가능

alter table public.board_posts enable row level security;

drop policy if exists "board_posts_select" on public.board_posts;
create policy "board_posts_select" on public.board_posts
  for select to anon, authenticated
  using (true);

drop policy if exists "board_posts_insert" on public.board_posts;
create policy "board_posts_insert" on public.board_posts
  for insert to authenticated
  with check (
    author_id = (auth.jwt() ->> 'sub')
    and (category <> 'notice' or public.board_is_admin())
  );

drop policy if exists "board_posts_update" on public.board_posts;
create policy "board_posts_update" on public.board_posts
  for update to authenticated
  using (
    author_id = (auth.jwt() ->> 'sub')
    or public.board_is_admin()
  )
  with check (
    (author_id = (auth.jwt() ->> 'sub') or public.board_is_admin())
    and (category <> 'notice' or public.board_is_admin())
  );

drop policy if exists "board_posts_delete" on public.board_posts;
create policy "board_posts_delete" on public.board_posts
  for delete to authenticated
  using (
    author_id = (auth.jwt() ->> 'sub')
    or public.board_is_admin()
  );

alter table public.board_comments enable row level security;

drop policy if exists "board_comments_select" on public.board_comments;
create policy "board_comments_select" on public.board_comments
  for select to anon, authenticated
  using (true);

drop policy if exists "board_comments_insert" on public.board_comments;
create policy "board_comments_insert" on public.board_comments
  for insert to authenticated
  with check (
    author_id = (auth.jwt() ->> 'sub')
    and exists (
      select 1 from public.board_posts p where p.id = post_id
    )
  );

drop policy if exists "board_comments_delete" on public.board_comments;
create policy "board_comments_delete" on public.board_comments
  for delete to authenticated
  using (
    author_id = (auth.jwt() ->> 'sub')
    or public.board_is_admin()
    or exists (
      select 1
      from public.board_posts p
      where p.id = board_comments.post_id
        and p.author_id = (auth.jwt() ->> 'sub')
    )
  );

alter table public.board_likes enable row level security;

drop policy if exists "board_likes_select" on public.board_likes;
create policy "board_likes_select" on public.board_likes
  for select to anon, authenticated
  using (true);

drop policy if exists "board_likes_insert" on public.board_likes;
create policy "board_likes_insert" on public.board_likes
  for insert to authenticated
  with check (
    user_id = (auth.jwt() ->> 'sub')
    and exists (
      select 1 from public.board_posts p where p.id = post_id
    )
  );

drop policy if exists "board_likes_delete" on public.board_likes;
create policy "board_likes_delete" on public.board_likes
  for delete to authenticated
  using (user_id = (auth.jwt() ->> 'sub'));

alter table public.board_attachments enable row level security;

drop policy if exists "board_attachments_select" on public.board_attachments;
create policy "board_attachments_select" on public.board_attachments
  for select to anon, authenticated
  using (true);

drop policy if exists "board_attachments_insert" on public.board_attachments;
create policy "board_attachments_insert" on public.board_attachments
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.board_posts p
      where p.id = post_id
        and (
          p.author_id = (auth.jwt() ->> 'sub')
          or public.board_is_admin()
        )
    )
  );

drop policy if exists "board_attachments_delete" on public.board_attachments;
create policy "board_attachments_delete" on public.board_attachments
  for delete to authenticated
  using (
    exists (
      select 1
      from public.board_posts p
      where p.id = post_id
        and (
          p.author_id = (auth.jwt() ->> 'sub')
          or public.board_is_admin()
        )
    )
  );

-- ----------------------------------------------------------------------------
-- 5. Storage 버킷 + 정책
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'board-files',
  'board-files',
  true,
  5242880, -- 5MB
  array[
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'application/pdf',
    'text/plain',
    'application/zip'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "board_files_select" on storage.objects;
create policy "board_files_select" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'board-files');

drop policy if exists "board_files_insert" on storage.objects;
create policy "board_files_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'board-files'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
  );

drop policy if exists "board_files_update" on storage.objects;
create policy "board_files_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'board-files'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
  )
  with check (
    bucket_id = 'board-files'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
  );

drop policy if exists "board_files_delete" on storage.objects;
create policy "board_files_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'board-files'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
  );

-- ----------------------------------------------------------------------------
-- 6. 관리자 등록 (본인 Clerk User ID)
--    Clerk Dashboard > Users > 해당 사용자 > User ID 복사 (user_xxx)
-- ----------------------------------------------------------------------------
-- insert into public.board_admins (user_id)
-- values ('user_xxxxxxxxxxxxxxxx')
-- on conflict (user_id) do nothing;

-- ----------------------------------------------------------------------------
-- 7. 확인용 쿼리 (선택)
-- ----------------------------------------------------------------------------
-- select * from public.board_posts order by created_at desc limit 5;
-- select * from public.board_attachments order by created_at desc limit 5;
-- select id, public from storage.buckets where id = 'board-files';
-- select schemaname, tablename, policyname from pg_policies
--   where schemaname = 'public' and tablename like 'board_%';
