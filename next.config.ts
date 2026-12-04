import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

let supabaseHost: string | null = null;
try {
  supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : null;
} catch {
  supabaseHost = null;
}

const nextConfig: NextConfig = {
  // Cloudflare 임시 터널 등 외부 도메인에서 개발 서버에 접근할 때 필요
  allowedDevOrigins: ["*.trycloudflare.com"],
  experimental: {
    agentFeedback: true,
    // 첨부파일 업로드(최대 3개 x 5MB)를 Server Action으로 받기 위한 여유
    serverActions: {
      bodySizeLimit: "20mb",
    },
    // Clerk proxy가 요청 본문을 버퍼링하는 한도
    proxyClientMaxBodySize: "20mb",
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      ...(supabaseHost
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHost,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : [
            {
              protocol: "https" as const,
              hostname: "*.supabase.co",
              pathname: "/storage/v1/object/public/**",
            },
          ]),
      // Clerk 사용자 프로필 이미지
      { protocol: "https", hostname: "img.clerk.com", pathname: "/**" },
      { protocol: "https", hostname: "images.clerk.dev", pathname: "/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
