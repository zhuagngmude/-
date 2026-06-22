import { PageHeader } from "@/components/PageHeader";
import { TemplateForm } from "@/components/templates/TemplateForm";

export default function NewTemplatePage() {
  return (
    <>
      <PageHeader
        eyebrow="模板管理"
        title="新建 Agent 模板"
        description="定义一个可复用的 Agent 模板，包含默认提示词和输入输出格式。"
      />
      <TemplateForm mode="create" />
    </>
  );
}
