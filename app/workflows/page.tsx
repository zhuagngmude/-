import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { formatDate } from "@/components/format";
import { DeleteWorkflowButton } from "@/components/workflows/DeleteWorkflowButton";

export const dynamic = "force-dynamic";

export default async function WorkflowsPage() {
  const workflows = await prisma.workflow.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { steps: true, runs: true } },
      steps: {
        orderBy: { order: "asc" },
        include: { agent: { select: { name: true } } },
      },
      runs: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true },
      },
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="工作流管理"
        title="工作流"
        description="把多个 Agent 按顺序组合成流水线，输入任务后依次执行。"
        action={
          <Link className="btn-primary" href="/workflows/new">
            新建工作流
          </Link>
        }
      />

      <section className="panel">
        {workflows.length === 0 ? (
          <EmptyState
            title="还没有工作流"
            description="先创建 Agent，再把它们组合成工作流。"
            action={
              <Link className="btn-primary" href="/workflows/new">
                新建工作流
              </Link>
            }
          />
        ) : (
          <table className="table-base">
            <thead>
              <tr>
                <th>名称</th>
                <th>步骤</th>
                <th>步骤数</th>
                <th>运行次数</th>
                <th>最近运行</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {workflows.map((w) => (
                <tr key={w.id}>
                  <td className="font-bold">
                    {w.name}
                    {w.description ? (
                      <p className="m-0 mt-1 text-sm text-brand-muted font-normal">
                        {w.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="text-brand-muted">
                    {w.steps.map((s) => s.agent.name).join(" → ")}
                  </td>
                  <td>{w._count.steps}</td>
                  <td>{w._count.runs}</td>
                  <td className="text-brand-muted whitespace-nowrap">
                    {w.runs[0] ? formatDate(w.runs[0].createdAt) : "未运行"}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1.5">
                      <Link className="btn-ghost" href={`/workflows/${w.id}/edit`}>
                        编辑
                      </Link>
                      <Link className="btn-ghost text-brand-blue" href={`/workflows/${w.id}/run`}>
                        运行
                      </Link>
                      <DeleteWorkflowButton id={w.id} name={w.name} />
                    </div>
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
