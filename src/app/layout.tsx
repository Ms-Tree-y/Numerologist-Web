import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "玄机阁 · AI 命理咨询",
  description:
    "沉浸式 AI 命理大师互动体验。八字命理、紫微斗数、奇门遁甲，古法排盘与现代 AI 的完美融合。",
  keywords: ["八字", "命理", "紫微斗数", "奇门遁甲", "AI算命", "排盘"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        {/* 预连接 Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* 中文字体 */}
        <link
          href="https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@400;500;600;700&family=Zhi+Mang+Xing&display=swap"
          rel="stylesheet"
        />
        {/* Favicon */}
        <link rel="icon" href="/icons/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-screen bg-background font-body antialiased">
        {/* 全局背景纹理 (淡宣纸质感) */}
        <div className="fixed inset-0 pointer-events-none opacity-[0.02] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-ink-900 to-transparent" />

        {children}
      </body>
    </html>
  );
}
