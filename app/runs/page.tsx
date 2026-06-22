import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { formatDate } from "@/components/format";

export const dynamic = "force-dynamic";

export default async function RunsPage() {
  const runs = await prisma.run.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      workflow: { select: { id: true, name: true } },
      _count: { select: { steps: true } },
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="运行记录"
        title="运行记录"
        description="每次运行都保存输入、输出、状态和错误信息。"
      />

      <section className="panel">
        {runs.length === 0 ? (
          <EmptyState
            title="暂无运行记录"
            description="运行一次工作流后，这里会显示记录。"
            action={
              <Link className="btn-primary" href="/workflows">
                去运行工作流
              </Link>
            }
          />
        ) : (
          <table className="table-base">
            <thead>
              <tr>
                <th>任务标题</th>
                <th>工作流</th>
                <th>状态</th>
                <th>步骤数</th>
                <th>创建时间</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id}>
                  <td className="font-bold">{r.title}</td>
                  <td className="text-brand-muted">{r.workflow?.name || "—"}</td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td>{r._count.steps}</td>
                  <td className="text-brand-muted whitespace-nowrap">
                    {formatDate(r.createdAt)}
                  </td>
                  <td className="text-right">
                    <Link className="btn-ghost" href={`/runs/${r.id}`}>
                      查看详情
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
