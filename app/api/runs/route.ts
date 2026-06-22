import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const runs = await prisma.run.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      workflow: {
        select: { id: true, name: true },
      },
      _count: { select: { steps: true } },
    },
  });

  return NextResponse.json(runs);
}
