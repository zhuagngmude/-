import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ApiConfigBanner } from "@/components/ApiConfigBanner";

export const metadata: Metadata = {
  title: "Agent 智能体工作流平台",
  description: "Agent 工厂 + 工作流流水线系统",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="min-h-screen flex">
          <Sidebar />
          <main className="flex-1 min-w-0 p-7">
            <ApiConfigBanner />
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
