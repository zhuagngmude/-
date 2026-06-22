"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

type TemplateFormProps = {
  mode: "create" | "edit";
  templateId?: string;
  initial?: {
    name: string;
    description: string;
    systemPrompt: string;
    inputSchema: string;
    outputSchema: string;
    constraints: string;
  };
};

export function TemplateForm({ mode, templateId, initial }: TemplateFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
    systemPrompt: initial?.systemPrompt || "",
    inputSchema: initial?.inputSchema || "",
    outputSchema: initial?.outputSchema || "",
    constraints: initial?.constraints || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (mode === "create") {
        await api("/api/templates", {
          method: "POST",
          body: JSON.stringify(form),
        });
      } else {
        await api(`/api/templates/${templateId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      }
      router.push("/templates");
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
        <label className="field-label">名称 *</label>
        <input
          className="input"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="例如：选题 Agent 模板"
          required
        />
      </div>

      <div className="mb-4">
        <label className="field-label">描述</label>
        <textarea
          className="textarea"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="这个模板的用途"
        />
      </div>

      <div className="mb-4">
        <label className="field-label">默认系统提示词 *</label>
        <textarea
          className="textarea min-h-[160px]"
          value={form.systemPrompt}
          onChange={(e) => update("systemPrompt", e.target.value)}
          placeholder="定义这个 Agent 的角色和默认行为"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="field-label">输入格式说明</label>
          <textarea
            className="textarea"
            value={form.inputSchema}
            onChange={(e) => update("inputSchema", e.target.value)}
            placeholder="例如：主题、受众、平台"
          />
        </div>
        <div>
          <label className="field-label">输出格式说明</label>
          <textarea
            className="textarea"
            value={form.outputSchema}
            onChange={(e) => update("outputSchema", e.target.value)}
            placeholder="例如：3 个选题，每个包含标题、受众、角度"
          />
        </div>
      </div>

      <div className="mb-5">
        <label className="field-label">约束规则</label>
        <textarea
          className="textarea"
          value={form.constraints}
          onChange={(e) => update("constraints", e.target.value)}
          placeholder="例如：选题之间要有明显差异"
        />
      </div>

      <div className="flex justify-end gap-2">
        <Link className="btn-secondary" href="/templates">
          取消
        </Link>
        <button className="btn-primary" type="submit" disabled={saving}>
          {saving ? "保存中..." : mode === "create" ? "创建模板" : "保存修改"}
        </button>
      </div>
    </form>
  );
}
