import { createClient } from "@supabase/supabase-js";

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase 환경 변수가 없습니다. .env.local 의 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 확인해 주세요.",
    );
  }

  return { url, key };
}

/**
 * 로그인 없이 읽기 전용으로 쓰는 클라이언트.
 * anon(publishable) role 로 동작하며 RLS 정책의 적용을 받는다.
 */
export function createPublicClient() {
  const { url, key } = getSupabaseEnv();

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
