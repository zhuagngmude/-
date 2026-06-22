import type { Agent, RunContext } from "@/types";

// 按 spec 8.3 规则组装 system prompt
export function buildSystemPrompt(agent: Pick<
  Agent,
  "role" | "goal" | "systemPrompt" | "inputSpec" | "outputSpec" | "forbiddenRules" | "qualityCriteria"
>): string {
  const lines: string[] = [];
  lines.push("你是一个指定角色的 Agent。你的角色、目标、输入要求、输出要求如下。");
  lines.push("");
  lines.push(`角色：${agent.role || "未指定"}`);
  lines.push("");
  lines.push(`目标：${agent.goal || "未指定"}`);
  lines.push("");
  lines.push(`系统规则：${agent.systemPrompt || "无"}`);
  lines.push("");
  lines.push(`输入要求：${agent.inputSpec || "无"}`);
  lines.push("");
  lines.push(`输出要求：${agent.outputSpec || "无"}`);
  lines.push("");
  lines.push(`禁止行为：${agent.forbiddenRules || "无"}`);
  lines.push("");
  lines.push(`质量标准：${agent.qualityCriteria || "无"}`);
  lines.push("");
  lines.push("请只完成当前步骤，不要假装已经完成其他步骤。");
  return lines.join("\n");
}

// 把运行上下文序列化为 user prompt
export function buildUserPrompt(context: RunContext): string {
  const lines: string[] = [];
  lines.push("用户任务和上下文：");
  lines.push("");
  lines.push(`【工作流】${context.workflow.name}`);
  if (context.workflow.description) {
    lines.push(`描述：${context.workflow.description}`);
  }
  lines.push("");
  lines.push(`【任务标题】${context.task.title}`);
  lines.push(`【任务目标】${context.task.goal}`);
  if (context.task.context) {
    lines.push(`【补充背景】${context.task.context}`);
  }
  lines.push("");
  lines.push(`【当前步骤】${context.currentStep.name}`);
  if (context.currentStep.description) {
    lines.push(`步骤说明：${context.currentStep.description}`);
  }
  lines.push("");

  if (context.previousOutputs.length === 0) {
    lines.push("【前面步骤输出】这是第一步，没有前序输出。");
  } else {
    lines.push("【前面步骤输出】");
    context.previousOutputs.forEach((item, index) => {
      lines.push("");
      lines.push(`--- 步骤 ${index + 1}: ${item.stepName}（${item.agentName}） ---`);
      lines.push(item.output);
    });
  }

  lines.push("");
  lines.push("请根据以上信息，完成当前步骤，并直接输出本步骤的结果。");
  return lines.join("\n");
}
