import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: { id: string } };

export async function GET(_request: Request, { params }: Params) {
  const run = await prisma.run.findUnique({
    where: { id: params.id },
    include: {
      workflow: true,
      steps: {
        orderBy: { order: "asc" },
        include: {
          agent: true,
          workflowStep: true,
        },
      },
    },
  });

  if (!run) {
    return NextResponse.json({ error: "运行记录不存在" }, { status: 404 });
  }

  return NextResponse.json(run);
}
