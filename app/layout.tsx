import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { SiteHeader } from "./components/SiteHeader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "게시판",
    template: "%s | 게시판",
  },
  description: "Clerk + Supabase로 만든 게시판",
};

// Clerk 헤더(Show/UserButton)가 인증 상태를 읽으므로 레이아웃은 요청 시 렌더링된다.
export const instant = false;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider>
      <html
        lang="ko"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
          <SiteHeader />
          {children}
          <footer className="mt-auto border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            Next.js 16 · Clerk · Supabase
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
