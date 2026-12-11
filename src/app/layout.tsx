import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local Growth Agent — 本地商家获客代运营工作台",
  description: "面向本地中小商家的专业 AI 获客代运营管理工作台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
