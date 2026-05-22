import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "StateLua by PeixeLua",
  description:
    "유저노트 기반 AI 국가 운영 시뮬레이션 챗봇. 긴 세계관을 작성하고, AI와 함께 정치·경제·외교·군사를 운영하세요.",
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
