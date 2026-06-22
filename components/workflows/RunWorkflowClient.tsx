"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

type Workflow = {
  id: string;
  name: string;
  description: string | null;
  steps: Array<{
    id: string;
    name: string;
    description: string | null;
    order: number;
    agent: { id: string; name: string; role: string };
  }>;
};

type Run = {
  id: string;
  status: string;
  errorMessage: string | null;
  steps: Array<{
    id: string;
    order: number;
    status: string;
    output: string | null;
    errorMessage: string | null;
    agent: { name: string };
    workflowStep: { name: string };
  }>;
};

export function RunWorkflowClient({ workflowId }: { workflowId: string }) {
  const router = useRouter();
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [form, setForm] = useState({
    title: "",
    userGoal: "",
    userContext: "",
  });
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => {
    api<Workflow>(`/api/workflows/${workflowId}`)
      .then((w) => {
        setWorkflow(w);
        setForm((prev) => ({
          ...prev,
          title: prev.title || (w.steps[0] ? `${w.name} - 任务` : ""),
        }));
      })
      .catch((err) => setError(err instanceof Error ? err.message : "加载失败"));
  }, [workflowId]);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setError(null);
    setRun(null);

    try {
      const result = await api<Run>(`/api/workflows/${workflowId}/run`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      setRun(result);
      // 刷新运行记录列表
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "运行失败");
    } finally {
      setRunning(false);
    }
  };

  if (!workflow) {
    return <div className="panel">加载中...</div>;
  }

  return (
    <div className="grid gap-4">
      <section className="panel">
        <div className="mb-4">
          <h2 className="text-lg font-bold m-0 mb-1.5">工作流步骤预览</h2>
          <p className="text-brand-muted text-sm m-0">
            {workflow.name}
            {workflow.description ? ` · ${workflow.description}` : ""}
          </p>
        </div>
        <div className="grid gap-2.5">
          {workflow.steps.map((step, index) => (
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
      </section>

      <form onSubmit={handleRun} className="panel">
        <div className="mb-4">
          <h2 className="text-lg font-bold m-0 mb-1.5">输入任务</h2>
          <p className="text-brand-muted text-sm m-0">
            系统会依次调用每个 Agent，上一步输出会传给下一步。
          </p>
        </div>

        {error ? (
          <div className="mb-4 rounded-lg border border-brand-red bg-brand-redSoft px-4 py-3 text-sm text-brand-red whitespace-pre-wrap">
            {error}
          </div>
        ) : null}

        <div className="mb-4">
          <label className="field-label">任务标题 *</label>
          <input
            className="input"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="例如：AI Agent 工作流短视频"
            required
          />
        </div>

        <div className="mb-4">
          <label className="field-label">任务目标 *</label>
          <textarea
            className="textarea"
            value={form.userGoal}
            onChange={(e) => setForm((prev) => ({ ...prev, userGoal: e.target.value }))}
            placeholder="例如：做一条 60 秒短视频，讲清楚 Agent 工作流有什么用，目标用户是 AI 新手。"
            required
          />
        </div>

        <div className="mb-5">
          <label className="field-label">补充背景（可选）</label>
          <textarea
            className="textarea"
            value={form.userContext}
            onChange={(e) => setForm((prev) => ({ ...prev, userContext: e.target.value }))}
            placeholder="任何额外信息，例如目标用户、平台、风格要求"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Link className="btn-secondary" href="/workflows">
            返回
          </Link>
          <button className="btn-primary" type="submit" disabled={running}>
            {running ? "运行中..." : "开始运行"}
          </button>
        </div>
      </form>

      {run ? (
        <section className="panel">
          <div className="flex justify-between items-start gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold m-0 mb-1.5">运行结果</h2>
              <p className="text-brand-muted text-sm m-0">
                运行 ID：<code className="text-xs">{run.id}</code>
              </p>
            </div>
            <StatusBadge status={run.status} />
          </div>

          {run.errorMessage ? (
            <div className="mb-4 rounded-lg border border-brand-red bg-brand-redSoft px-4 py-3 text-sm text-brand-red whitespace-pre-wrap">
              {run.errorMessage}
            </div>
          ) : null}

          <div className="grid gap-3">
            {run.steps.map((step, index) => (
              <div
                key={step.id}
                className="border border-brand-line rounded-lg p-3.5 bg-brand-panel2"
              >
                <header className="flex justify-between gap-3 mb-2.5">
                  <strong>
                    {String(index + 1).padStart(2, "0")} {step.agent.name}
                    <span className="ml-2 text-sm text-brand-muted font-normal">
                      {step.workflowStep.name}
                    </span>
                  </strong>
                  <StatusBadge status={step.status} />
                </header>
                {step.errorMessage ? (
                  <pre className="m-0 mt-2 p-3 rounded bg-brand-redSoft text-brand-red text-sm whitespace-pre-wrap break-words overflow-auto max-h-80">
                    {step.errorMessage}
                  </pre>
                ) : null}
                {step.output ? (
                  <pre className="m-0 mt-2 p-3 rounded bg-white border border-brand-line text-slate-700 text-sm whitespace-pre-wrap break-words overflow-auto max-h-80 leading-relaxed">
                    {step.output}
                  </pre>
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Link className="btn-secondary" href={`/runs/${run.id}`}>
              查看完整运行记录
            </Link>
            {run.status === "completed" ? (
              <a className="btn-primary" href={`/render/${run.id}`}>
                🎬 渲染视频
              </a>
            ) : null}
            <button
              className="btn-secondary"
              type="button"
              onClick={() => setRun(null)}
            >
              再运行一次
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
