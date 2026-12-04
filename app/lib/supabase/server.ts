import { createClient } from "@supabase/supabase-js";
import { auth } from "@clerk/nextjs/server";

/**
 * Clerk 세션 토큰을 Supabase 요청에 실어 보내는 클라이언트.
 * Supabase Third-party auth(Clerk) 설정이 되어 있어야 authenticated role 로 인식된다.
 * 서버(Server Component / Server Action / Route Handler)에서만 사용한다.
 */
export function createClerkSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase 환경 변수가 없습니다. .env.local 의 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 확인해 주세요.",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    async accessToken() {
      const { getToken } = await auth();
      return getToken();
    },
  });
}
