import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { formatDate } from "@/components/format";
import { DeleteTemplateButton } from "@/components/templates/DeleteTemplateButton";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const templates = await prisma.agentTemplate.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { agents: true } } },
  });

  return (
    <>
      <PageHeader
        eyebrow="模板管理"
        title="Agent 模板"
        description="创建可复用的 Agent 模板，基于模板可以快速创建具体 Agent。"
        action={
          <Link className="btn-primary" href="/templates/new">
            新建模板
          </Link>
        }
      />

      <section className="panel">
        {templates.length === 0 ? (
          <EmptyState
            title="还没有模板"
            description="创建第一个 Agent 模板，开始搭建你的流水线。"
            action={
              <Link className="btn-primary" href="/templates/new">
                新建模板
              </Link>
            }
          />
        ) : (
          <table className="table-base">
            <thead>
              <tr>
                <th>名称</th>
                <th>描述</th>
                <th>关联 Agent</th>
                <th>创建时间</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((t) => (
                <tr key={t.id}>
                  <td className="font-bold">{t.name}</td>
                  <td className="text-brand-muted max-w-md">
                    {t.description || "—"}
                  </td>
                  <td>{t._count.agents}</td>
                  <td className="text-brand-muted whitespace-nowrap">
                    {formatDate(t.createdAt)}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1.5">
                      <Link className="btn-ghost" href={`/templates/${t.id}`}>
                        编辑
                      </Link>
                      <DeleteTemplateButton id={t.id} name={t.name} agentCount={t._count.agents} />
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
