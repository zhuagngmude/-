import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/components/format";

export const dynamic = "force-dynamic";

export default async function RunDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const run = await prisma.run.findUnique({
    where: { id: params.id },
    include: {
      workflow: true,
      steps: {
        orderBy: { order: "asc" },
        include: {
          agent: true,
          workflowStep: true,
        },
      },
    },
  });

  if (!run) notFound();

  return (
    <>
      <PageHeader
        eyebrow="运行记录"
        title={run.title}
        description={`工作流：${run.workflow.name} · 创建于 ${formatDate(run.createdAt)}`}
        action={
          <div className="flex gap-2 flex-wrap">
            {run.status === "completed" ? (
              <a className="btn-primary" href={`/render/${run.id}`}>
                🎬 渲染视频
              </a>
            ) : null}
            <Link className="btn-secondary" href={`/workflows/${run.workflow.id}/run`}>
              再运行一次
            </Link>
          </div>
        }
      />

      <div className="grid gap-4">
        <section className="panel">
          <div className="flex justify-between items-start gap-4 mb-4 flex-wrap">
            <div>
              <h2 className="text-lg font-bold m-0 mb-1.5">运行状态</h2>
              <p className="text-brand-muted text-sm m-0">
                运行 ID：<code className="text-xs">{run.id}</code>
              </p>
            </div>
            <StatusBadge status={run.status} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="field-label">任务目标</p>
              <p className="m-0 whitespace-pre-wrap break-words">{run.userGoal}</p>
            </div>
            <div>
              <p className="field-label">补充背景</p>
              <p className="m-0 whitespace-pre-wrap break-words">
                {run.userContext || "—"}
              </p>
            </div>
          </div>

          {run.errorMessage ? (
            <div className="mt-4 rounded-lg border border-brand-red bg-brand-redSoft px-4 py-3 text-sm text-brand-red whitespace-pre-wrap">
              {run.errorMessage}
            </div>
          ) : null}

          {run.finalOutput ? (
            <div className="mt-4">
              <p className="field-label">最终结果</p>
              <pre className="m-0 p-4 rounded-lg bg-brand-panel2 border border-brand-line text-slate-700 text-sm whitespace-pre-wrap break-words overflow-auto max-h-96 leading-relaxed">
                {run.finalOutput}
              </pre>
            </div>
          ) : null}
        </section>

        <section className="panel">
          <div className="mb-4">
            <h2 className="text-lg font-bold m-0 mb-1.5">每一步执行记录</h2>
            <p className="text-brand-muted text-sm m-0">
              共 {run.steps.length} 步。每一步的输入、输出、状态和错误都会被保存。
            </p>
          </div>

          <div className="grid gap-3">
            {run.steps.map((step, index) => (
              <div
                key={step.id}
                className="border border-brand-line rounded-lg p-4 bg-brand-panel2"
              >
                <header className="flex justify-between gap-3 mb-3 flex-wrap">
                  <div>
                    <strong>
                      {String(index + 1).padStart(2, "0")} {step.agent.name}
                    </strong>
                    <span className="ml-2 text-sm text-brand-muted">
                      {step.workflowStep.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-brand-muted">
                      {step.startedAt ? formatDate(step.startedAt) : "—"}
                      {" → "}
                      {step.finishedAt ? formatDate(step.finishedAt) : "—"}
                    </span>
                    <StatusBadge status={step.status} />
                  </div>
                </header>

                {step.input ? (
                  <div className="mb-3">
                    <p className="field-label">输入</p>
                    <pre className="m-0 p-3 rounded bg-white border border-brand-line text-slate-700 text-xs whitespace-pre-wrap break-words overflow-auto max-h-60 leading-relaxed">
                      {step.input}
                    </pre>
                  </div>
                ) : null}

                {step.output ? (
                  <div className="mb-3">
                    <p className="field-label">输出</p>
                    <pre className="m-0 p-3 rounded bg-white border border-brand-line text-slate-700 text-sm whitespace-pre-wrap break-words overflow-auto max-h-80 leading-relaxed">
                      {step.output}
                    </pre>
                  </div>
                ) : null}

                {step.errorMessage ? (
                  <div>
                    <p className="field-label">错误信息</p>
                    <pre className="m-0 p-3 rounded bg-brand-redSoft text-brand-red text-sm whitespace-pre-wrap break-words overflow-auto max-h-60">
                      {step.errorMessage}
                    </pre>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
