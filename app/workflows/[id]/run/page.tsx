import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { RunWorkflowClient } from "@/components/workflows/RunWorkflowClient";

export const dynamic = "force-dynamic";

export default async function RunWorkflowPage({
  params,
}: {
  params: { id: string };
}) {
  const workflow = await prisma.workflow.findUnique({
    where: { id: params.id },
    select: { id: true },
  });

  if (!workflow) notFound();

  return (
    <>
      <PageHeader
        eyebrow="工作流运行"
        title="运行工作流"
        description="输入任务目标，系统会依次调用每个 Agent。"
      />
      <RunWorkflowClient workflowId={workflow.id} />
    </>
  );
}
