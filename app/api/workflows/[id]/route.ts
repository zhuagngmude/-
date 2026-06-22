import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: { id: string } };

export async function GET(_request: Request, { params }: Params) {
  const workflow = await prisma.workflow.findUnique({
    where: { id: params.id },
    include: {
      steps: {
        orderBy: { order: "asc" },
        include: { agent: true },
      },
      runs: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!workflow) {
    return NextResponse.json({ error: "工作流不存在" }, { status: 404 });
  }

  return NextResponse.json(workflow);
}

export async function PUT(request: Request, { params }: Params) {
  const body = await request.json();

  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json({ error: "名称不能为空" }, { status: 400 });
  }

  const steps: Array<{
    id?: string;
    name: string;
    description: string | null;
    agentId: string;
  }> = Array.isArray(body.steps) ? body.steps : [];

  for (const step of steps) {
    if (!step.agentId) {
      return NextResponse.json({ error: "每个步骤必须绑定一个 Agent" }, { status: 400 });
    }
    if (!step.name || !step.name.trim()) {
      return NextResponse.json({ error: "每个步骤必须有名称" }, { status: 400 });
    }
  }

  // 简化策略：先删除旧步骤，再创建新步骤（第一版不做 diff）
  await prisma.workflowStep.deleteMany({ where: { workflowId: params.id } });

  const workflow = await prisma.workflow.update({
    where: { id: params.id },
    data: {
      name: body.name.trim(),
      description: body.description?.trim() || null,
      steps: {
        create: steps.map((step, index) => ({
          name: step.name.trim(),
          description: step.description || null,
          order: index,
          agentId: step.agentId,
        })),
      },
    },
    include: {
      steps: { orderBy: { order: "asc" }, include: { agent: true } },
    },
  });

  return NextResponse.json(workflow);
}

export async function DELETE(_request: Request, { params }: Params) {
  // 级联删除会自动处理 steps 和 runs
  await prisma.workflow.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
