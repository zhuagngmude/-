"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "控制台" },
  { href: "/templates", label: "Agent 模板" },
  { href: "/agents", label: "Agent" },
  { href: "/workflows", label: "工作流" },
  { href: "/runs", label: "运行记录" },
  { href: "/docs", label: "项目文档" },
];

export function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <aside className="sticky top-0 h-screen w-[260px] shrink-0 bg-brand-sidebar text-slate-100 flex flex-col gap-7 p-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg grid place-items-center bg-green-500 text-green-950 font-black">
          A
        </div>
        <div>
          <strong className="block">AgentFlow</strong>
          <span className="block mt-0.5 text-[13px] text-slate-400">智能体流水线</span>
        </div>
      </div>

      <nav className="grid gap-2" aria-label="主导航">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block rounded-lg px-3.5 py-3 transition ${
              isActive(item.href)
                ? "bg-white/10 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto p-4 rounded-lg border border-white/10 bg-white/5">
        <span className="block text-xs text-slate-400">当前版本</span>
        <strong className="block mt-1">MVP v0.1</strong>
        <p className="mt-2.5 text-[13px] leading-relaxed text-slate-300">
          先跑通“创建 Agent -&gt; 组合流程 -&gt; 运行任务 -&gt; 查看结果”的闭环。
        </p>
      </div>
    </aside>
  );
}
