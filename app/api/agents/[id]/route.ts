import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: { id: string } };

export async function GET(_request: Request, { params }: Params) {
  const agent = await prisma.agent.findUnique({
    where: { id: params.id },
    include: { template: true },
  });

  if (!agent) {
    return NextResponse.json({ error: "Agent 不存在" }, { status: 404 });
  }

  return NextResponse.json(agent);
}

export async function PUT(request: Request, { params }: Params) {
  const body = await request.json();

  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json({ error: "名称不能为空" }, { status: 400 });
  }
  if (!body.role || typeof body.role !== "string" || !body.role.trim()) {
    return NextResponse.json({ error: "角色不能为空" }, { status: 400 });
  }
  if (!body.goal || typeof body.goal !== "string" || !body.goal.trim()) {
    return NextResponse.json({ error: "目标不能为空" }, { status: 400 });
  }
  if (!body.systemPrompt || typeof body.systemPrompt !== "string") {
    return NextResponse.json({ error: "系统提示词不能为空" }, { status: 400 });
  }

  const agent = await prisma.agent.update({
    where: { id: params.id },
    data: {
      templateId: body.templateId || null,
      name: body.name.trim(),
      role: body.role.trim(),
      goal: body.goal.trim(),
      systemPrompt: body.systemPrompt,
      inputSpec: body.inputSpec?.trim() || null,
      outputSpec: body.outputSpec?.trim() || null,
      forbiddenRules: body.forbiddenRules?.trim() || null,
      qualityCriteria: body.qualityCriteria?.trim() || null,
    },
  });

  return NextResponse.json(agent);
}

export async function DELETE(_request: Request, { params }: Params) {
  // 检查是否被工作流步骤引用
  const stepCount = await prisma.workflowStep.count({
    where: { agentId: params.id },
  });

  if (stepCount > 0) {
    return NextResponse.json(
      { error: `有 ${stepCount} 个工作流步骤引用此 Agent，无法删除。请先移除相关步骤。` },
      { status: 400 },
    );
  }

  await prisma.agent.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
