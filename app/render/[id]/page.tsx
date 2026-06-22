import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { VideoPlayer } from "@/components/render/VideoPlayer";

export const dynamic = "force-dynamic";

export default async function RenderPage({
  params,
}: {
  params: { id: string };
}) {
  const run = await prisma.run.findUnique({
    where: { id: params.id },
    include: {
      steps: {
        orderBy: { order: "asc" },
        include: { agent: { select: { name: true } } },
      },
    },
  });

  if (!run) notFound();

  const lastStep = run.steps[run.steps.length - 1];
  const timeline = lastStep?.output || run.finalOutput || null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black"
        style={{ zIndex: 99999 }}
      >
        <VideoPlayer timeline={timeline} />
      </div>
      <Link
        href={`/runs/${run.id}`}
        className="fixed top-4 left-4 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-bold text-white hover:bg-white/20 transition"
        style={{ zIndex: 999999 }}
      >
        ← 返回记录
      </Link>
    </>
  );
}
