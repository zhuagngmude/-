import { NextResponse } from "next/server";
import { getModelConfig } from "@/lib/model-provider";

// 前端用来判断是否已配置 API Key
export async function GET() {
  const config = getModelConfig();
  return NextResponse.json({
    configured: config.configured,
    provider: config.provider,
    model: config.model,
    missing: config.missing,
  });
}
