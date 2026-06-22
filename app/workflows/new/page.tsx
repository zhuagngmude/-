import { PageHeader } from "@/components/PageHeader";
import { WorkflowForm } from "@/components/workflows/WorkflowForm";

export default function NewWorkflowPage() {
  return (
    <>
      <PageHeader
        eyebrow="工作流管理"
        title="新建工作流"
        description="添加步骤并绑定 Agent，组成顺序流水线。"
      />
      <WorkflowForm mode="create" />
    </>
  );
}
