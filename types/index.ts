// 运行状态枚举
export const RunStatus = {
  Pending: "pending",
  Running: "running",
  Completed: "completed",
  Failed: "failed",
} as const;

export type RunStatusValue = (typeof RunStatus)[keyof typeof RunStatus];

export function isRunStatus(value: string): value is RunStatusValue {
  return Object.values(RunStatus).includes(value as RunStatusValue);
}

// 模型调用统一接口
export type GenerateInput = {
  system: string;
  user: string;
};

export type GenerateOutput = {
  text: string;
  raw?: unknown;
};

export interface ModelProvider {
  generate(input: GenerateInput): Promise<GenerateOutput>;
}

// 模型配置状态，用于页面提示
export type ModelConfigStatus = {
  configured: boolean;
  provider: string;
  model: string;
  missing: string[];
};

// 运行上下文（每一步执行时传给 PromptBuilder）
export type RunContext = {
  workflow: {
    name: string;
    description: string | null;
  };
  task: {
    title: string;
    goal: string;
    context: string | null;
  };
  currentStep: {
    name: string;
    description: string | null;
  };
  previousOutputs: Array<{
    stepName: string;
    agentName: string;
    output: string;
  }>;
};
