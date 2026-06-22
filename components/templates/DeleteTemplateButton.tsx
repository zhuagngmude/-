"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export function DeleteTemplateButton({
  id,
  name,
  agentCount,
}: {
  id: string;
  name: string;
  agentCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await api(`/api/templates/${id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeleting(false);
      setOpen(false);
    }
  };

  return (
    <>
      <button
        className="btn-ghost text-brand-red hover:bg-brand-redSoft"
        onClick={() => setOpen(true)}
        disabled={agentCount > 0}
        title={agentCount > 0 ? `有 ${agentCount} 个 Agent 基于此模板，无法删除` : "删除"}
      >
        删除
      </button>
      {error ? (
        <div className="fixed bottom-4 right-4 rounded-lg border border-brand-red bg-brand-redSoft px-4 py-3 text-sm text-brand-red shadow-card">
          {error}
        </div>
      ) : null}
      <ConfirmDialog
        open={open}
        title="删除模板"
        message={`确定要删除模板「${name}」吗？此操作不可撤销。`}
        onConfirm={handleDelete}
        onCancel={() => setOpen(false)}
        confirmText={deleting ? "删除中..." : "确认删除"}
      />
    </>
  );
}
