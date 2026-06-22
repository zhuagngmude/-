"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Config = {
  configured: boolean;
  provider: string;
  model: string;
  missing: string[];
};

// 当 API Key 未配置时，在页面顶部显示提示横幅
export function ApiConfigBanner() {
  const [config, setConfig] = useState<Config | null>(null);

  useEffect(() => {
    api<Config>("/api/config")
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  if (!config || config.configured) return null;

  return (
    <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <strong className="font-bold">模型 API 未配置：</strong>
      缺少 {config.missing.join(", ")}。请在项目根目录的{" "}
      <code className="px-1 py-0.5 rounded bg-amber-100">.env.local</code> 中填写真实密钥后重启服务，否则运行工作流会失败。页面浏览和 CRUD 不受影响。
    </div>
  );
}
