import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Simora — AI 시뮬레이션 챗봇",
  description:
    "Simora는 유저노트를 기억하며 이어지는 AI 시뮬레이션 챗봇 앱입니다. 현재는 국가 운영 시뮬 베타를 제공합니다.",
};

export const viewport = {
  themeColor: "#090d0a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="dark">
      <body className="min-h-screen antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
