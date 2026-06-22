import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { WorkflowForm } from "@/components/workflows/WorkflowForm";

export const dynamic = "force-dynamic";

export default async function EditWorkflowPage({
  params,
}: {
  params: { id: string };
}) {
  const workflow = await prisma.workflow.findUnique({
    where: { id: params.id },
    include: {
      steps: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!workflow) notFound();

  return (
    <>
      <PageHeader
        eyebrow="工作流管理"
        title="编辑工作流"
        description={workflow.name}
      />
      <WorkflowForm
        mode="edit"
        workflowId={workflow.id}
        initial={{
          name: workflow.name,
          description: workflow.description || "",
          steps: workflow.steps.map((s) => ({
            id: s.id,
            name: s.name,
            description: s.description || "",
            agentId: s.agentId,
          })),
        }}
      />
    </>
  );
}
