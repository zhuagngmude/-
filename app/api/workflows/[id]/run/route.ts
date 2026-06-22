import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { executeWorkflow } from "@/lib/workflow-engine";
import { getModelConfig } from "@/lib/model-provider";

type Params = { params: { id: string } };

// 创建并执行一次工作流
export async function POST(request: Request, { params }: Params) {
  const body = await request.json().catch(() => ({}));

  if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "任务标题不能为空" }, { status: 400 });
  }
  if (!body.userGoal || typeof body.userGoal !== "string" || !body.userGoal.trim()) {
    return NextResponse.json({ error: "任务目标不能为空" }, { status: 400 });
  }

  // 检查模型配置
  const config = getModelConfig();
  if (!config.configured) {
    return NextResponse.json(
      {
        error: `缺少模型配置：${config.missing.join(", ")}。请在 .env.local 中配置后再运行工作流。`,
      },
      { status: 400 },
    );
  }

  try {
    const { runId } = await executeWorkflow(params.id, {
      title: body.title.trim(),
      userGoal: body.userGoal.trim(),
      userContext: body.userContext?.trim() || undefined,
    });

    const run = await prisma.run.findUnique({
      where: { id: runId },
      include: {
        steps: {
          orderBy: { order: "asc" },
          include: { agent: true, workflowStep: true },
        },
        workflow: true,
      },
    });

    return NextResponse.json(run, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
