import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: { id: string } };

export async function GET(_request: Request, { params }: Params) {
  const template = await prisma.agentTemplate.findUnique({
    where: { id: params.id },
    include: { agents: { orderBy: { createdAt: "desc" } } },
  });

  if (!template) {
    return NextResponse.json({ error: "模板不存在" }, { status: 404 });
  }

  return NextResponse.json(template);
}

export async function PUT(request: Request, { params }: Params) {
  const body = await request.json();

  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json({ error: "名称不能为空" }, { status: 400 });
  }
  if (!body.systemPrompt || typeof body.systemPrompt !== "string") {
    return NextResponse.json({ error: "系统提示词不能为空" }, { status: 400 });
  }

  const template = await prisma.agentTemplate.update({
    where: { id: params.id },
    data: {
      name: body.name.trim(),
      description: body.description?.trim() || null,
      systemPrompt: body.systemPrompt,
      inputSchema: body.inputSchema?.trim() || null,
      outputSchema: body.outputSchema?.trim() || null,
      constraints: body.constraints?.trim() || null,
    },
  });

  return NextResponse.json(template);
}

export async function DELETE(_request: Request, { params }: Params) {
  // 删除模板前检查是否有 Agent 在使用
  const count = await prisma.agent.count({
    where: { templateId: params.id },
  });

  if (count > 0) {
    return NextResponse.json(
      { error: `有 ${count} 个 Agent 基于此模板，无法删除。请先删除或解绑相关 Agent。` },
      { status: 400 },
    );
  }

  await prisma.agentTemplate.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
