import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const agents = await prisma.agent.findMany({
    orderBy: { createdAt: "desc" },
    include: { template: true },
  });
  return NextResponse.json(agents);
}

export async function POST(request: Request) {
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

  const agent = await prisma.agent.create({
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

  return NextResponse.json(agent, { status: 201 });
}
