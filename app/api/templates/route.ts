import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 获取模板列表
export async function GET() {
  const templates = await prisma.agentTemplate.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { agents: true } } },
  });
  return NextResponse.json(templates);
}

// 创建模板
export async function POST(request: Request) {
  const body = await request.json();

  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json({ error: "名称不能为空" }, { status: 400 });
  }
  if (!body.systemPrompt || typeof body.systemPrompt !== "string") {
    return NextResponse.json({ error: "系统提示词不能为空" }, { status: 400 });
  }

  const template = await prisma.agentTemplate.create({
    data: {
      name: body.name.trim(),
      description: body.description?.trim() || null,
      systemPrompt: body.systemPrompt,
      inputSchema: body.inputSchema?.trim() || null,
      outputSchema: body.outputSchema?.trim() || null,
      constraints: body.constraints?.trim() || null,
    },
  });

  return NextResponse.json(template, { status: 201 });
}
