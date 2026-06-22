import { PageHeader } from "@/components/PageHeader";
import { AgentForm } from "@/components/agents/AgentForm";

export default function NewAgentPage() {
  return (
    <>
      <PageHeader
        eyebrow="Agent 管理"
        title="新建 Agent"
        description="基于模板创建具体 Agent，可自定义角色、目标和提示词。"
      />
      <AgentForm mode="create" />
    </>
  );
}
