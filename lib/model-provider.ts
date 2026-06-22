import OpenAI from "openai";
import type {
  GenerateInput,
  GenerateOutput,
  ModelConfigStatus,
  ModelProvider,
} from "@/types";

const PROVIDER_CONFIG: Record<
  string,
  { baseURL: string; keyEnv: string; defaultModel: string; keyLabel: string }
> = {
  openai: {
    baseURL: "https://api.openai.com/v1",
    keyEnv: "OPENAI_API_KEY",
    defaultModel: "gpt-4.1-mini",
    keyLabel: "OPENAI_API_KEY",
  },
  deepseek: {
    baseURL: "https://api.deepseek.com",
    keyEnv: "DEEPSEEK_API_KEY",
    defaultModel: "deepseek-chat",
    keyLabel: "DEEPSEEK_API_KEY",
  },
};

export function getModelConfig(): ModelConfigStatus {
  const provider = process.env.AI_PROVIDER || "openai";
  const cfg = PROVIDER_CONFIG[provider];

  if (!cfg) {
    return {
      configured: false,
      provider,
      model: "",
      missing: [`AI_PROVIDER 值无效（支持: ${Object.keys(PROVIDER_CONFIG).join(", ")}）`],
    };
  }

  const apiKey = process.env[cfg.keyEnv];
  const model = process.env.AI_MODEL || cfg.defaultModel;

  const missing: string[] = [];
  if (!apiKey || apiKey === "your_api_key_here") {
    missing.push(cfg.keyLabel);
  }

  return {
    configured: missing.length === 0,
    provider,
    model,
    missing,
  };
}

const providerCache = new Map<string, { provider: OpenAIModelProvider }>();

// 通用 OpenAI 兼容实现（支持 OpenAI / DeepSeek 等所有兼容 API）
class OpenAIModelProvider implements ModelProvider {
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string, baseURL: string) {
    this.client = new OpenAI({ apiKey, baseURL });
    this.model = model;
  }

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
      temperature: 0.7,
    });

    const text = response.choices[0]?.message?.content?.trim() || "";

    if (!text) {
      throw new Error("模型返回内容为空");
    }

    return { text, raw: response };
  }
}

export function getModelProvider(): ModelProvider {
  const config = getModelConfig();

  if (!config.configured) {
    throw new Error(
      `缺少模型配置：${config.missing.join(", ")}。请在 .env.local 中配置后再运行工作流。`,
    );
  }

  const cfg = PROVIDER_CONFIG[config.provider];
  if (!cfg) {
    throw new Error(`不支持的 AI_PROVIDER: ${config.provider}`);
  }

  const apiKey = process.env[cfg.keyEnv] as string;

  return new OpenAIModelProvider(apiKey, config.model, cfg.baseURL);
}
