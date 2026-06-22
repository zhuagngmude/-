"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

type Agent = {
  id: string;
  name: string;
  role: string;
};

type Step = {
  id?: string;
  name: string;
  description: string;
  agentId: string;
};

type WorkflowFormProps = {
  mode: "create" | "edit";
  workflowId?: string;
  initial?: {
    name: string;
    description: string;
    steps: Step[];
  };
};

export function WorkflowForm({ mode, workflowId, initial }: WorkflowFormProps) {
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
  });
  const [steps, setSteps] = useState<Step[]>(
    initial?.steps || [{ name: "", description: "", agentId: "" }],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Agent[]>("/api/agents").then(setAgents).catch(() => setAgents([]));
  }, []);

  const updateField = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateStep = (index: number, key: keyof Step, value: string) => {
    setSteps((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      // 选择 Agent 时，如果步骤名为空，自动用 Agent 名填充
      if (key === "agentId") {
        const agent = agents.find((a) => a.id === value);
        if (agent && !next[index].name) {
          next[index].name = agent.name;
        }
      }
      return next;
    });
  };

  const addStep = () =>
    setSteps((prev) => [...prev, { name: "", description: "", agentId: "" }]);

  const removeStep = (index: number) =>
    setSteps((prev) => prev.filter((_, i) => i !== index));

  const moveStep = (index: number, direction: -1 | 1) => {
    setSteps((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    // 过滤掉没有选 Agent 的空步骤
    const validSteps = steps.filter((s) => s.agentId);

    if (validSteps.length === 0) {
      setError("至少需要添加一个步骤并绑定 Agent");
      setSaving(false);
      return;
    }

    try {
      const payload = { ...form, steps: validSteps };
      if (mode === "create") {
        const created = await api<{ id: string }>("/api/workflows", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        router.push(`/workflows/${created.id}/run`);
      } else {
        await api(`/api/workflows/${workflowId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        router.push("/workflows");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 max-w-4xl">
      <section className="panel">
        {error ? (
          <div className="mb-4 rounded-lg border border-brand-red bg-brand-redSoft px-4 py-3 text-sm text-brand-red">
            {error}
          </div>
        ) : null}

        <div className="mb-4">
          <label className="field-label">工作流名称 *</label>
          <input
            className="input"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="例如：短视频内容生产流水线"
            required
          />
        </div>

        <div>
          <label className="field-label">描述</label>
          <textarea
            className="textarea"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="这个工作流做什么"
          />
        </div>
      </section>

      <section className="panel">
        <div className="flex justify-between items-start gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold m-0 mb-1.5">步骤</h2>
            <p className="text-brand-muted text-sm m-0">
              按顺序添加步骤，每个步骤绑定一个 Agent。上一步输出会传给下一步。
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={addStep}>
            添加步骤
          </button>
        </div>

        {agents.length === 0 ? (
          <div className="p-4 border border-dashed border-brand-line rounded-lg bg-brand-panel2 text-sm text-brand-muted">
            还没有 Agent，请先{" "}
            <Link className="text-brand-blue font-bold" href="/agents/new">
              创建 Agent
            </Link>
            。
          </div>
        ) : (
          <div className="grid gap-3">
            {steps.map((step, index) => (
              <div
                key={index}
                className="grid grid-cols-[40px_1fr] gap-3 p-4 border border-brand-line rounded-lg bg-brand-panel2"
              >
                <div className="flex flex-col items-center gap-1">
                  <span className="w-9 h-9 rounded-lg grid place-items-center bg-brand-blueSoft text-blue-900 font-extrabold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    className="btn-ghost px-1 py-0.5 text-xs"
                    onClick={() => moveStep(index, -1)}
                    disabled={index === 0}
                    title="上移"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn-ghost px-1 py-0.5 text-xs"
                    onClick={() => moveStep(index, 1)}
                    disabled={index === steps.length - 1}
                    title="下移"
                  >
                    ↓
                  </button>
                </div>

                <div className="grid gap-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="field-label">步骤名称 *</label>
                      <input
                        className="input"
                        value={step.name}
                        onChange={(e) => updateStep(index, "name", e.target.value)}
                        placeholder="例如：选题"
                        required
                      />
                    </div>
                    <div>
                      <label className="field-label">绑定 Agent *</label>
                      <select
                        className="select"
                        value={step.agentId}
                        onChange={(e) => updateStep(index, "agentId", e.target.value)}
                        required
                      >
                        <option value="">选择 Agent</option>
                        {agents.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}（{a.role}）
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="field-label">步骤说明</label>
                    <input
                      className="input"
                      value={step.description}
                      onChange={(e) => updateStep(index, "description", e.target.value)}
                      placeholder="这一步要做什么"
                    />
                  </div>
                  {steps.length > 1 ? (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        className="btn-ghost text-brand-red hover:bg-brand-redSoft"
                        onClick={() => removeStep(index)}
                      >
                        移除步骤
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex justify-end gap-2">
        <Link className="btn-secondary" href="/workflows">
          取消
        </Link>
        <button className="btn-primary" type="submit" disabled={saving}>
          {saving
            ? "保存中..."
            : mode === "create"
              ? "创建工作流"
              : "保存修改"}
        </button>
      </div>
    </form>
  );
}
