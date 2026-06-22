"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

type Template = {
  id: string;
  name: string;
  systemPrompt: string;
  inputSchema: string | null;
  outputSchema: string | null;
  constraints: string | null;
};

type AgentFormProps = {
  mode: "create" | "edit";
  agentId?: string;
  initial?: {
    templateId: string;
    name: string;
    role: string;
    goal: string;
    systemPrompt: string;
    inputSpec: string;
    outputSpec: string;
    forbiddenRules: string;
    qualityCriteria: string;
  };
};

export function AgentForm({ mode, agentId, initial }: AgentFormProps) {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [form, setForm] = useState({
    templateId: initial?.templateId || "",
    name: initial?.name || "",
    role: initial?.role || "",
    goal: initial?.goal || "",
    systemPrompt: initial?.systemPrompt || "",
    inputSpec: initial?.inputSpec || "",
    outputSpec: initial?.outputSpec || "",
    forbiddenRules: initial?.forbiddenRules || "",
    qualityCriteria: initial?.qualityCriteria || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Template[]>("/api/templates").then(setTemplates).catch(() => setTemplates([]));
  }, []);

  const update = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // 选择模板时，把模板的默认值填入空字段
  const handleTemplateChange = (templateId: string) => {
    setForm((prev) => {
      if (!templateId) return { ...prev, templateId: "" };
      const tpl = templates.find((t) => t.id === templateId);
      if (!tpl) return { ...prev, templateId };
      return {
        ...prev,
        templateId,
        systemPrompt: prev.systemPrompt || tpl.systemPrompt,
        inputSpec: prev.inputSpec || tpl.inputSchema || "",
        outputSpec: prev.outputSpec || tpl.outputSchema || "",
        forbiddenRules: prev.forbiddenRules || tpl.constraints || "",
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (mode === "create") {
        await api("/api/agents", {
          method: "POST",
          body: JSON.stringify(form),
        });
      } else {
        await api(`/api/agents/${agentId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      }
      router.push("/agents");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="panel max-w-3xl">
      {error ? (
        <div className="mb-4 rounded-lg border border-brand-red bg-brand-redSoft px-4 py-3 text-sm text-brand-red">
          {error}
        </div>
      ) : null}

      <div className="mb-4">
        <label className="field-label">基于模板（可选）</label>
        <select
          className="select"
          value={form.templateId}
          onChange={(e) => handleTemplateChange(e.target.value)}
        >
          <option value="">不基于模板</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-brand-muted">
          选择模板后会自动填充空字段，仍可继续修改。
        </p>
      </div>

      <div className="mb-4">
        <label className="field-label">名称 *</label>
        <input
          className="input"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="例如：选题 Agent"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="field-label">角色 *</label>
          <input
            className="input"
            value={form.role}
            onChange={(e) => update("role", e.target.value)}
            placeholder="例如：内容选题专家"
            required
          />
        </div>
        <div>
          <label className="field-label">目标 *</label>
          <input
            className="input"
            value={form.goal}
            onChange={(e) => update("goal", e.target.value)}
            placeholder="例如：生成 3 个差异化选题"
            required
          />
        </div>
      </div>

      <div className="mb-4">
        <label className="field-label">系统提示词 *</label>
        <textarea
          className="textarea min-h-[160px]"
          value={form.systemPrompt}
          onChange={(e) => update("systemPrompt", e.target.value)}
          placeholder="定义 Agent 的行为规则"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="field-label">输入要求</label>
          <textarea
            className="textarea"
            value={form.inputSpec}
            onChange={(e) => update("inputSpec", e.target.value)}
            placeholder="例如：主题、受众、平台"
          />
        </div>
        <div>
          <label className="field-label">输出要求</label>
          <textarea
            className="textarea"
            value={form.outputSpec}
            onChange={(e) => update("outputSpec", e.target.value)}
            placeholder="例如：3 个选题，每个包含标题、受众、角度"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <div>
          <label className="field-label">禁止行为</label>
          <textarea
            className="textarea"
            value={form.forbiddenRules}
            onChange={(e) => update("forbiddenRules", e.target.value)}
            placeholder="例如：不要输出与主题无关的选题"
          />
        </div>
        <div>
          <label className="field-label">质量标准</label>
          <textarea
            className="textarea"
            value={form.qualityCriteria}
            onChange={(e) => update("qualityCriteria", e.target.value)}
            placeholder="例如：选题差异明显、切入角度清晰"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Link className="btn-secondary" href="/agents">
          取消
        </Link>
        <button className="btn-primary" type="submit" disabled={saving}>
          {saving ? "保存中..." : mode === "create" ? "创建 Agent" : "保存修改"}
        </button>
      </div>
    </form>
  );
}
