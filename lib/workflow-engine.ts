import { prisma } from "@/lib/prisma";
import { getModelProvider } from "@/lib/model-provider";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/prompt-builder";
import { RunStatus } from "@/types";
import type { RunContext } from "@/types";

// 创建 Run 并按顺序执行所有步骤
// 任一步骤失败：RunStep 标记 failed，Run 标记 failed，停止后续步骤
// 全部成功：Run 标记 completed，最后一步 output 写入 Run.finalOutput
export async function executeWorkflow(
  workflowId: string,
  input: { title: string; userGoal: string; userContext?: string },
): Promise<{ runId: string }> {
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId },
    include: {
      steps: {
        orderBy: { order: "asc" },
        include: { agent: true },
      },
    },
  });

  if (!workflow) {
    throw new Error("工作流不存在");
  }

  if (workflow.steps.length === 0) {
    throw new Error("工作流没有任何步骤，无法运行");
  }

  // 1. 创建 Run（pending）
  const run = await prisma.run.create({
    data: {
      workflowId: workflow.id,
      title: input.title,
      userGoal: input.userGoal,
      userContext: input.userContext || null,
      status: RunStatus.Pending,
    },
  });

  // 2. 创建所有 RunStep（pending）
  const runSteps = await Promise.all(
    workflow.steps.map((step) =>
      prisma.runStep.create({
        data: {
          runId: run.id,
          workflowStepId: step.id,
          agentId: step.agentId,
          order: step.order,
          status: RunStatus.Pending,
        },
      }),
    ),
  );

  // 3. Run 改为 running
  await prisma.run.update({
    where: { id: run.id },
    data: { status: RunStatus.Running },
  });

  const provider = getModelProvider();
  const previousOutputs: RunContext["previousOutputs"] = [];

  // 4. 按 order 顺序执行
  for (let i = 0; i < workflow.steps.length; i += 1) {
    const step = workflow.steps[i];
    const runStep = runSteps[i];

    await prisma.runStep.update({
      where: { id: runStep.id },
      data: { status: RunStatus.Running, startedAt: new Date() },
    });

    const context: RunContext = {
      workflow: {
        name: workflow.name,
        description: workflow.description,
      },
      task: {
        title: input.title,
        goal: input.userGoal,
        context: input.userContext || null,
      },
      currentStep: {
        name: step.name,
        description: step.description,
      },
      previousOutputs: [...previousOutputs],
    };

    const systemPrompt = buildSystemPrompt(step.agent);
    const userPrompt = buildUserPrompt(context);

    try {
      const result = await provider.generate({
        system: systemPrompt,
        user: userPrompt,
      });

      await prisma.runStep.update({
        where: { id: runStep.id },
        data: {
          status: RunStatus.Completed,
          input: userPrompt,
          output: result.text,
          finishedAt: new Date(),
        },
      });

      previousOutputs.push({
        stepName: step.name,
        agentName: step.agent.name,
        output: result.text,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await prisma.runStep.update({
        where: { id: runStep.id },
        data: {
          status: RunStatus.Failed,
          input: userPrompt,
          errorMessage: message,
          finishedAt: new Date(),
        },
      });

      await prisma.run.update({
        where: { id: run.id },
        data: {
          status: RunStatus.Failed,
          errorMessage: `步骤 ${i + 1}（${step.name}）执行失败：${message}`,
        },
      });

      return { runId: run.id };
    }
  }

  // 5. 全部成功，最后一步 output 写入 finalOutput
  const lastOutput = previousOutputs[previousOutputs.length - 1]?.output || null;
  await prisma.run.update({
    where: { id: run.id },
    data: {
      status: RunStatus.Completed,
      finalOutput: lastOutput,
    },
  });

  return { runId: run.id };
}
