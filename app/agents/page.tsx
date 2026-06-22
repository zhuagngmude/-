import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { formatDate } from "@/components/format";
import { DeleteAgentButton } from "@/components/agents/DeleteAgentButton";

export const dynamic = "force-dynamic";

export default async function AgentsPage() {
  const agents = await prisma.agent.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      template: { select: { id: true, name: true } },
      _count: { select: { workflowSteps: true } },
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="Agent 管理"
        title="Agent"
        description="基于模板创建具体 Agent，配置角色、目标、提示词和质量标准。"
        action={
          <Link className="btn-primary" href="/agents/new">
            新建 Agent
          </Link>
        }
      />

      <section className="panel">
        {agents.length === 0 ? (
          <EmptyState
            title="还没有 Agent"
            description="先创建 Agent 模板，再基于模板创建 Agent。"
            action={
              <Link className="btn-primary" href="/agents/new">
                新建 Agent
              </Link>
            }
          />
        ) : (
          <table className="table-base">
            <thead>
              <tr>
                <th>名称</th>
                <th>角色</th>
                <th>目标</th>
                <th>基于模板</th>
                <th>引用步骤</th>
                <th>创建时间</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((a) => (
                <tr key={a.id}>
                  <td className="font-bold">{a.name}</td>
                  <td>{a.role}</td>
                  <td className="text-brand-muted max-w-xs">{a.goal}</td>
                  <td className="text-brand-muted">
                    {a.template ? a.template.name : "—"}
                  </td>
                  <td>{a._count.workflowSteps}</td>
                  <td className="text-brand-muted whitespace-nowrap">
                    {formatDate(a.createdAt)}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1.5">
                      <Link className="btn-ghost" href={`/agents/${a.id}`}>
                        编辑
                      </Link>
                      <DeleteAgentButton
                        id={a.id}
                        name={a.name}
                        stepCount={a._count.workflowSteps}
                      />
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
