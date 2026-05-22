import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Simora by PeixeLua — AI 시뮬레이션 챗봇",
  description:
    "Simora는 유저노트, 사건 로그, 인물 기억, 세계 상태를 바탕으로 장기 대화를 이어가는 AI 시뮬레이션 챗봇 플랫폼입니다. 현재는 첫 번째 베타 모드로 국가 운영 시뮬 챗봇을 제공합니다.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="dark">
      <body className="min-h-screen bg-bg text-ink antialiased">
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
