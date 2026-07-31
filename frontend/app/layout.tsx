import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "反诈 AI 警官 · 24 小时反诈研判助手",
  description:
    "基于 RAG 知识库的反诈智能体：描述可疑经历，AI 警官为你实时研判诈骗风险。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
