import { redirect } from "next/navigation";

// redirect()는 렌더링 중 제어 흐름 예외를 던지므로 instant 검증을 끈다.
export const instant = false;

export default function Home() {
  redirect("/board");
}
