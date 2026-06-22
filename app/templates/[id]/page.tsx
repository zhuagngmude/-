import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { TemplateForm } from "@/components/templates/TemplateForm";

export const dynamic = "force-dynamic";

export default async function EditTemplatePage({
  params,
}: {
  params: { id: string };
}) {
  const template = await prisma.agentTemplate.findUnique({
    where: { id: params.id },
  });

  if (!template) notFound();

  return (
    <>
      <PageHeader
        eyebrow="模板管理"
        title="编辑 Agent 模板"
        description={template.name}
      />
      <TemplateForm
        mode="edit"
        templateId={template.id}
        initial={{
          name: template.name,
          description: template.description || "",
          systemPrompt: template.systemPrompt,
          inputSchema: template.inputSchema || "",
          outputSchema: template.outputSchema || "",
          constraints: template.constraints || "",
        }}
      />
    </>
  );
}
