import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const workflows = await prisma.workflow.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { steps: true, runs: true } },
      steps: {
        orderBy: { order: "asc" },
        include: { agent: true },
      },
      runs: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true, status: true },
      },
    },
  });

  return NextResponse.json(workflows);
}

export async function POST(request: Request) {
  const body = await request.json();

  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json({ error: "名称不能为空" }, { status: 400 });
  }

  const steps: Array<{
    name: string;
    description: string | null;
    order: number;
    agentId: string;
  }> = Array.isArray(body.steps) ? body.steps : [];

  // 校验步骤
  for (const step of steps) {
    if (!step.agentId) {
      return NextResponse.json({ error: "每个步骤必须绑定一个 Agent" }, { status: 400 });
    }
    if (!step.name || !step.name.trim()) {
      return NextResponse.json({ error: "每个步骤必须有名称" }, { status: 400 });
    }
  }

  const workflow = await prisma.workflow.create({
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

  return NextResponse.json(workflow, { status: 201 });
}
