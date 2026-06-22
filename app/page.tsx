import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { formatDate } from "@/components/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [templateCount, agentCount, workflowCount, runCount, recentRuns, defaultWorkflow] =
    await Promise.all([
      prisma.agentTemplate.count(),
      prisma.agent.count(),
      prisma.workflow.count(),
      prisma.run.count(),
      prisma.run.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { workflow: { select: { id: true, name: true } } },
      }),
      prisma.workflow.findFirst({
        orderBy: { createdAt: "asc" },
        include: {
          steps: {
            orderBy: { order: "asc" },
            include: { agent: true },
          },
        },
      }),
    ]);

  const metrics = [
    { label: "Agent 模板", value: templateCount, hint: "选题、脚本、审核、总结" },
    { label: "可用 Agent", value: agentCount, hint: "基于模板创建的具体 Agent" },
    { label: "工作流", value: workflowCount, hint: "顺序执行流水线" },
    { label: "运行次数", value: runCount, hint: "累计执行记录" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Agent 工厂 / 工作流编排器"
        title="控制台"
        description="查看系统状态，快速进入常用操作。"
        action={
          defaultWorkflow ? (
            <Link className="btn-primary" href={`/workflows/${defaultWorkflow.id}/run`}>
              运行默认工作流
            </Link>
          ) : null
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {metrics.map((m) => (
          <article key={m.label} className="panel">
            <span className="text-[13px] text-brand-muted">{m.label}</span>
            <strong className="block my-2 text-3xl">{m.value}</strong>
            <p className="text-brand-muted text-sm">{m.hint}</p>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.8fr] gap-4 mb-4">
        <section className="panel">
          <div className="flex justify-between items-start gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold m-0 mb-1.5">默认流水线</h2>
              <p className="text-brand-muted text-sm m-0">
                输入目标后，系统按顺序调用每个 Agent。
              </p>
            </div>
            {defaultWorkflow ? (
              <span className="status-badge status-running">可运行</span>
            ) : (
              <span className="status-badge status-pending">未配置</span>
            )}
          </div>

          {defaultWorkflow ? (
            <div className="grid gap-2.5">
              {defaultWorkflow.steps.map((step, index) => (
                <div
                  key={step.id}
                  className="grid grid-cols-[42px_1fr] gap-3 p-3.5 border border-brand-line rounded-lg bg-brand-panel2"
                >
                  <span className="row-span-2 w-[34px] h-[34px] rounded-lg grid place-items-center bg-brand-blueSoft text-blue-900 font-extrabold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <strong>{step.agent.name}</strong>
                  <p className="m-0 text-sm text-brand-muted">
                    {step.description || step.name}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="还没有工作流"
              description="先创建 Agent，再组合成工作流。"
              action={
                <Link className="btn-primary" href="/workflows/new">
                  新建工作流
                </Link>
              }
            />
          )}
        </section>

        <section className="panel">
          <div className="mb-4">
            <h2 className="text-lg font-bold m-0 mb-1.5">快捷操作</h2>
            <p className="text-brand-muted text-sm m-0">常用入口。</p>
          </div>
          <div className="grid gap-2.5">
            <Link className="btn-secondary w-full" href="/templates/new">
              新建 Agent 模板
            </Link>
            <Link className="btn-secondary w-full" href="/agents/new">
              新建 Agent
            </Link>
            <Link className="btn-secondary w-full" href="/workflows/new">
              新建工作流
            </Link>
            <Link className="btn-secondary w-full" href="/workflows">
              运行工作流
            </Link>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="flex justify-between items-start gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold m-0 mb-1.5">最近运行</h2>
            <p className="text-brand-muted text-sm m-0">最近 5 次执行记录。</p>
          </div>
          <Link className="btn-ghost" href="/runs">
            查看全部
          </Link>
        </div>

        {recentRuns.length === 0 ? (
          <EmptyState
            title="暂无运行记录"
            description="运行一次工作流后，这里会显示记录。"
          />
        ) : (
          <div className="grid gap-2.5">
            {recentRuns.map((run) => (
              <Link
                key={run.id}
                href={`/runs/${run.id}`}
                className="flex justify-between items-center gap-4 p-3.5 border border-brand-line rounded-lg bg-brand-panel2 hover:border-brand-blue transition"
              >
                <div className="min-w-0">
                  <strong className="block truncate">{run.title}</strong>
                  <p className="m-0 mt-1 text-sm text-brand-muted truncate">
                    {run.workflow?.name || "—"} · {formatDate(run.createdAt)}
                  </p>
                </div>
                <StatusBadge status={run.status} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
