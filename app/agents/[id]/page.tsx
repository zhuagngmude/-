import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { AgentForm } from "@/components/agents/AgentForm";

export const dynamic = "force-dynamic";

export default async function EditAgentPage({
  params,
}: {
  params: { id: string };
}) {
  const agent = await prisma.agent.findUnique({
    where: { id: params.id },
  });

  if (!agent) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Agent 管理"
        title="编辑 Agent"
        description={agent.name}
      />
      <AgentForm
        mode="edit"
        agentId={agent.id}
        initial={{
          templateId: agent.templateId || "",
          name: agent.name,
          role: agent.role,
          goal: agent.goal,
          systemPrompt: agent.systemPrompt,
          inputSpec: agent.inputSpec || "",
          outputSpec: agent.outputSpec || "",
          forbiddenRules: agent.forbiddenRules || "",
          qualityCriteria: agent.qualityCriteria || "",
        }}
      />
    </>
  );
}
