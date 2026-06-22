# Agent 智能体工作流平台完整开发文档

版本：v0.1 MVP  
用途：把本文档发给任意 AI 编程工具后，可按文档从 0 到 1 开发一个可运行的 Agent 工作流平台。  
项目定位：一个“Agent 工厂 + 工作流流水线”系统，用户可以创建不同功能的 Agent，把多个 Agent 串成流程，并运行任务查看每一步产出。

---

## 1. 项目总目标

### 1.1 一句话说明

构建一个 Web App，让用户可以像搭流水线一样创建、配置、组合和运行多个 AI Agent，从而批量生成不同功能的智能体工作流。

### 1.2 目标用户

- 想用 AI 做短视频、文案、项目管理、资料整理、代码辅助的人。
- 想把重复性流程沉淀成模板的个人或小团队。
- 不想每次都从零写提示词，而是希望复用 Agent 和工作流的人。

### 1.3 核心价值

- 把零散的 AI 对话变成可复用流程。
- 把复杂任务拆成多个职责明确的 Agent。
- 让上一个 Agent 的输出自动传给下一个 Agent。
- 保存每次运行过程，方便复盘和改进。
- 支持未来扩展为 Agent 市场、工具调用、多模型选择和团队协作。

---

## 2. 第一版 MVP 范围

### 2.1 第一版必须实现

1. Agent 模板管理
   - 创建模板
   - 编辑模板
   - 删除模板
   - 查看模板详情

2. Agent 管理
   - 基于模板创建具体 Agent
   - 配置 Agent 名称、角色、目标、提示词、输入要求、输出要求
   - 查看 Agent 列表和详情

3. 工作流管理
   - 创建工作流
   - 给工作流添加多个步骤
   - 每个步骤绑定一个 Agent
   - 支持顺序执行：第 1 步 -> 第 2 步 -> 第 3 步

4. 工作流运行
   - 用户输入一个任务目标
   - 系统依次调用每个 Agent
   - 每一步把前一步输出作为上下文传入
   - 保存每一步输入、输出、状态、错误信息

5. 运行记录
   - 查看所有运行记录
   - 查看某次运行的完整步骤
   - 查看最终结果
   - 失败时显示失败原因

6. 基础模型配置
   - 支持通过环境变量读取 AI API Key
   - 不要把 API Key 写死在代码里
   - 第一版只需要接入一个模型供应商即可，但代码结构要方便后续扩展

### 2.2 第一版暂不实现

- 不做复杂拖拽画布。
- 不做多用户权限系统。
- 不做 Agent 市场。
- 不做插件市场。
- 不做复杂条件分支。
- 不做并行 Agent 执行。
- 不做长期记忆和向量数据库。
- 不做自动联网搜索工具。
- 不做支付、订阅、积分。

第一版重点是跑通闭环：创建 Agent -> 创建工作流 -> 输入任务 -> 依次执行 -> 查看结果。

---

## 3. 推荐技术栈

### 3.1 产品形态

Web App。

原因：

- 用户可以在浏览器中直接使用。
- 适合管理模板、工作流、运行记录。
- 后续容易部署和分享。
- AI 编程工具对 Web App 支持较好。

### 3.2 技术方案

推荐：

- 前端和后端：Next.js + React + TypeScript
- 样式：Tailwind CSS
- 数据库：SQLite + Prisma
- AI 调用：封装统一的 `ModelProvider`
- 部署：本地优先，后续可部署到 Vercel / Railway / Render

### 3.3 环境变量

使用 `.env.local` 管理敏感信息。

示例：

```env
AI_PROVIDER=openai
OPENAI_API_KEY=请用户自己填写
OPENAI_MODEL=gpt-4.1-mini
DATABASE_URL="file:./dev.db"
```

注意：

- 不要在代码中写死真实 API Key。
- 不要把 `.env.local` 提交到仓库。
- 如果没有 API Key，页面应提示用户配置环境变量。

---

## 4. 用户核心流程

### 4.1 创建 Agent 的流程

```text
进入 Agent 模板页
-> 新建模板
-> 填写模板名称、用途、默认提示词、输入格式、输出格式
-> 保存模板
-> 进入 Agent 页
-> 基于模板创建 Agent
-> 修改 Agent 的具体角色、目标、约束
-> 保存 Agent
```

### 4.2 创建工作流的流程

```text
进入工作流页
-> 新建工作流
-> 填写名称和描述
-> 添加步骤
-> 每个步骤选择一个 Agent
-> 设置步骤顺序
-> 保存工作流
```

### 4.3 运行工作流的流程

```text
进入工作流详情页
-> 点击运行
-> 输入任务目标
-> 系统创建 Run
-> 执行第 1 个 Agent
-> 保存第 1 步输出
-> 把第 1 步输出传给第 2 个 Agent
-> 依次执行所有步骤
-> 保存最终结果
-> 展示完整运行记录
```

### 4.4 失败处理流程

```text
某一步执行失败
-> 保存错误信息
-> 当前 Run 状态变成 failed
-> 页面展示失败步骤、失败原因、已完成步骤输出
-> 用户可以复制错误或重新运行
```

第一版不需要自动重试，后续版本再加。

---

## 5. 页面设计

### 5.1 控制台首页 `/`

用途：让用户快速看到系统状态。

显示内容：

- Agent 模板数量
- Agent 数量
- 工作流数量
- 运行次数
- 最近运行记录
- 快捷按钮：
  - 新建 Agent 模板
  - 新建 Agent
  - 新建工作流
  - 运行工作流

### 5.2 Agent 模板列表 `/templates`

显示内容：

- 模板名称
- 描述
- 默认角色
- 创建时间
- 操作按钮：查看、编辑、删除

功能：

- 新建模板
- 搜索模板
- 删除模板前二次确认

### 5.3 Agent 模板编辑 `/templates/new` 和 `/templates/[id]`

字段：

- 名称 `name`
- 描述 `description`
- 默认系统提示词 `systemPrompt`
- 输入格式说明 `inputSchema`
- 输出格式说明 `outputSchema`
- 约束规则 `constraints`

### 5.4 Agent 列表 `/agents`

显示内容：

- Agent 名称
- 基于哪个模板
- 角色
- 目标
- 创建时间
- 操作按钮：查看、编辑、删除

### 5.5 Agent 编辑 `/agents/new` 和 `/agents/[id]`

字段：

- 名称 `name`
- 模板 `templateId`
- 角色 `role`
- 目标 `goal`
- 系统提示词 `systemPrompt`
- 输入要求 `inputSpec`
- 输出要求 `outputSpec`
- 禁止行为 `forbiddenRules`
- 质量标准 `qualityCriteria`

### 5.6 工作流列表 `/workflows`

显示内容：

- 工作流名称
- 描述
- 步骤数量
- 最近运行时间
- 操作按钮：查看、编辑、运行、删除

### 5.7 工作流编辑 `/workflows/new` 和 `/workflows/[id]/edit`

字段：

- 名称 `name`
- 描述 `description`
- 步骤列表 `steps`

每个步骤包含：

- 步骤名称
- 选择 Agent
- 步骤说明
- 排序

第一版步骤排序可用上移/下移按钮，不需要拖拽。

### 5.8 工作流运行页 `/workflows/[id]/run`

显示内容：

- 工作流名称
- 工作流步骤预览
- 任务输入框
- 运行按钮

任务输入字段：

- 任务标题
- 任务目标
- 补充背景

### 5.9 运行详情 `/runs/[id]`

显示内容：

- 运行状态：pending / running / completed / failed
- 原始任务输入
- 每一步执行记录
- 每一步 Agent 名称
- 每一步输入
- 每一步输出
- 错误信息
- 最终结果

---

## 6. 数据模型

使用 Prisma 定义数据模型。

### 6.1 AgentTemplate

```prisma
model AgentTemplate {
  id           String   @id @default(cuid())
  name         String
  description  String?
  systemPrompt String
  inputSchema  String?
  outputSchema String?
  constraints  String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  agents       Agent[]
}
```

### 6.2 Agent

```prisma
model Agent {
  id              String   @id @default(cuid())
  templateId      String?
  name            String
  role            String
  goal            String
  systemPrompt    String
  inputSpec       String?
  outputSpec      String?
  forbiddenRules  String?
  qualityCriteria String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  template        AgentTemplate? @relation(fields: [templateId], references: [id])
  workflowSteps   WorkflowStep[]
  runSteps        RunStep[]
}
```

### 6.3 Workflow

```prisma
model Workflow {
  id          String   @id @default(cuid())
  name        String
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  steps       WorkflowStep[]
  runs        Run[]
}
```

### 6.4 WorkflowStep

```prisma
model WorkflowStep {
  id          String   @id @default(cuid())
  workflowId  String
  agentId     String
  name        String
  description String?
  order       Int
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  workflow    Workflow @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  agent       Agent    @relation(fields: [agentId], references: [id])
  runSteps    RunStep[]
}
```

### 6.5 Run

```prisma
model Run {
  id             String   @id @default(cuid())
  workflowId     String
  title          String
  userGoal       String
  userContext    String?
  status         String   @default("pending")
  finalOutput    String?
  errorMessage   String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  workflow       Workflow @relation(fields: [workflowId], references: [id])
  steps          RunStep[]
}
```

### 6.6 RunStep

```prisma
model RunStep {
  id             String   @id @default(cuid())
  runId          String
  workflowStepId String
  agentId        String
  order          Int
  status         String   @default("pending")
  input          String?
  output         String?
  errorMessage   String?
  startedAt      DateTime?
  finishedAt     DateTime?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  run            Run          @relation(fields: [runId], references: [id], onDelete: Cascade)
  workflowStep   WorkflowStep @relation(fields: [workflowStepId], references: [id])
  agent          Agent        @relation(fields: [agentId], references: [id])
}
```

---

## 7. API 设计

可以使用 Next.js Route Handlers。

### 7.1 Templates API

- `GET /api/templates`
  - 获取模板列表

- `POST /api/templates`
  - 创建模板

- `GET /api/templates/[id]`
  - 获取模板详情

- `PUT /api/templates/[id]`
  - 更新模板

- `DELETE /api/templates/[id]`
  - 删除模板

### 7.2 Agents API

- `GET /api/agents`
- `POST /api/agents`
- `GET /api/agents/[id]`
- `PUT /api/agents/[id]`
- `DELETE /api/agents/[id]`

### 7.3 Workflows API

- `GET /api/workflows`
- `POST /api/workflows`
- `GET /api/workflows/[id]`
- `PUT /api/workflows/[id]`
- `DELETE /api/workflows/[id]`

### 7.4 Runs API

- `GET /api/runs`
  - 获取运行记录列表

- `POST /api/workflows/[id]/run`
  - 创建并执行一次工作流

- `GET /api/runs/[id]`
  - 获取运行详情

第一版可以让运行接口同步执行。如果步骤很多，后续再改成队列或后台任务。

---

## 8. 工作流执行引擎

### 8.1 核心原则

Agent 之间不直接聊天。

系统通过运行引擎进行调度：

```text
读取工作流步骤
-> 组装当前 Agent 的 prompt
-> 调用模型
-> 保存输出
-> 把输出传给下一步
-> 直到结束
```

### 8.2 每一步输入结构

每个 Agent 执行时，应收到以下上下文：

```json
{
  "workflow": {
    "name": "短视频生产工作流",
    "description": "从选题到发布文案"
  },
  "task": {
    "title": "做一条 AI 工具介绍视频",
    "goal": "生成一条 60 秒短视频的完整脚本",
    "context": "目标用户是普通职场人"
  },
  "currentStep": {
    "name": "脚本生成",
    "description": "根据选题生成口播稿和分镜"
  },
  "previousOutputs": [
    {
      "stepName": "选题",
      "agentName": "选题 Agent",
      "output": "..."
    }
  ]
}
```

### 8.3 Prompt 组装规则

每次调用模型时，建议这样组装：

```text
系统提示词：
你是一个指定角色的 Agent。你的角色、目标、输入要求、输出要求如下：

角色：
{agent.role}

目标：
{agent.goal}

系统规则：
{agent.systemPrompt}

输入要求：
{agent.inputSpec}

输出要求：
{agent.outputSpec}

禁止行为：
{agent.forbiddenRules}

质量标准：
{agent.qualityCriteria}

用户任务和上下文：
{serializedRunContext}

请只完成当前步骤，不要假装已经完成其他步骤。
```

### 8.4 状态流转

Run 状态：

- `pending`
- `running`
- `completed`
- `failed`

RunStep 状态：

- `pending`
- `running`
- `completed`
- `failed`

执行逻辑：

```text
创建 Run，状态 pending
创建所有 RunStep，状态 pending
Run 改为 running
按 order 顺序执行 RunStep
当前 RunStep 改为 running
调用模型
成功后保存 output，RunStep 改为 completed
失败后保存 errorMessage，RunStep 改为 failed，Run 改为 failed
所有步骤完成后，Run 改为 completed
最后一步 output 保存为 Run.finalOutput
```

---

## 9. 模型调用封装

### 9.1 统一接口

创建 `ModelProvider`，避免业务代码直接依赖某个模型 SDK。

接口概念：

```ts
type GenerateInput = {
  system: string;
  user: string;
};

type GenerateOutput = {
  text: string;
  raw?: unknown;
};

interface ModelProvider {
  generate(input: GenerateInput): Promise<GenerateOutput>;
}
```

### 9.2 错误处理

必须处理：

- API Key 缺失
- 模型调用失败
- 返回内容为空
- 网络错误

页面上不要暴露完整密钥或敏感环境变量。

---

## 10. 默认种子数据

为了让用户第一次打开就能试用，建议提供 seed 数据。

### 10.1 默认 Agent 模板

1. 选题 Agent 模板
   - 用途：根据任务目标生成多个选题方向。
   - 输出：标题、受众、切入角度、推荐理由。

2. 脚本 Agent 模板
   - 用途：把选题扩展成视频脚本、文案或结构化内容。
   - 输出：标题、正文、分段结构、注意事项。

3. 审核 Agent 模板
   - 用途：检查内容是否清晰、可执行、有风险。
   - 输出：问题清单、修改建议、是否通过。

4. 总结 Agent 模板
   - 用途：整合前面所有结果，输出最终交付物。
   - 输出：最终版本、摘要、下一步建议。

### 10.2 默认工作流

名称：短视频内容生产流水线

步骤：

1. 选题 Agent
2. 脚本 Agent
3. 审核 Agent
4. 总结 Agent

用户输入示例：

```text
我要做一条介绍 AI Agent 工作流的 60 秒短视频，目标用户是想用 AI 提高效率的新手。
```

---

## 11. UI 风格要求

整体风格：

- 像一个效率工具，不要做成营销落地页。
- 首页直接进入控制台，不需要大幅宣传 Hero。
- 信息密度适中，适合反复使用。
- 使用清晰的表格、表单、详情页和运行记录。

组件建议：

- 顶部或左侧导航
- 表格列表
- 表单编辑
- 步骤卡片
- 状态徽标
- 运行日志面板
- 删除确认弹窗

颜色建议：

- 背景使用浅灰或白色。
- 主按钮使用清晰的蓝色或绿色。
- 状态颜色：
  - pending：灰色
  - running：蓝色
  - completed：绿色
  - failed：红色

---

## 12. 目录结构建议

```text
app/
  page.tsx
  templates/
  agents/
  workflows/
  runs/
  api/
components/
  layout/
  templates/
  agents/
  workflows/
  runs/
lib/
  prisma.ts
  model-provider.ts
  workflow-engine.ts
  prompt-builder.ts
prisma/
  schema.prisma
  seed.ts
types/
  index.ts
```

---

## 13. 开发阶段拆分

### 阶段 1：项目初始化

目标：

- 创建 Next.js 项目
- 配置 TypeScript
- 配置 Tailwind CSS
- 配置 Prisma 和 SQLite
- 创建基础布局和导航

完成标准：

- `npm run dev` 可启动
- 首页能打开
- 数据库能迁移成功

### 阶段 2：数据模型和 CRUD

目标：

- 实现 AgentTemplate CRUD
- 实现 Agent CRUD
- 实现 Workflow CRUD
- 实现 WorkflowStep 管理

完成标准：

- 可以创建模板
- 可以创建 Agent
- 可以创建工作流
- 可以给工作流添加多个步骤

### 阶段 3：运行引擎

目标：

- 实现 prompt builder
- 实现 model provider
- 实现 workflow engine
- 实现运行接口
- 保存 Run 和 RunStep

完成标准：

- 输入一个任务后，工作流可以按步骤执行
- 每一步输出被保存
- 最终结果可查看

### 阶段 4：运行记录和详情页

目标：

- 实现运行列表页
- 实现运行详情页
- 展示每一步输入、输出、状态、错误

完成标准：

- 可以查看历史运行记录
- 可以复盘完整执行过程

### 阶段 5：体验优化和验收

目标：

- 增加 loading 状态
- 增加错误提示
- 增加删除确认
- 增加默认 seed 数据
- 补充基础测试或手动验收清单

完成标准：

- 新用户打开后可以直接使用默认工作流跑一次
- 常见错误有清晰提示

---

## 14. 验收清单

### 14.1 功能验收

- 可以成功创建 Agent 模板。
- 可以成功创建 Agent。
- 可以成功创建工作流。
- 可以给工作流添加至少 3 个步骤。
- 可以运行一个工作流。
- 每一步 Agent 都能收到前一步输出。
- 运行完成后可以看到最终结果。
- 可以查看每一步的输入和输出。
- 模型调用失败时，Run 状态变成 failed。
- API Key 缺失时，有明确提示。

### 14.2 数据验收

- 刷新页面后数据不丢失。
- 删除工作流时，对应步骤被删除。
- 删除模板不应误删已经创建的 Agent，除非代码中明确处理并提示。
- 运行记录应完整保存。

### 14.3 UI 验收

- 页面导航清晰。
- 表单字段不会溢出。
- 长文本输出可以滚动或换行。
- 运行状态颜色明确。
- 移动端至少可基本查看和操作。

### 14.4 安全验收

- 不在前端暴露 API Key。
- 不在日志中打印 API Key。
- `.env.local` 不提交。
- 用户输入需要做基础校验。

---

## 15. 后续版本规划

### v0.2

- 条件分支
- 人工审核节点
- 单步重新运行
- Prompt 版本管理
- 工作流复制

### v0.3

- 多模型选择
- 工具调用
- 文件上传
- 联网搜索
- 导出运行结果

### v0.4

- 团队协作
- 权限管理
- Agent 市场
- 工作流模板市场
- 运行成本统计

### v1.0

- 可视化工作流画布
- 并行执行
- 队列系统
- 长期记忆
- 插件生态

---

## 16. 给 AI 编程工具的完整执行提示词

把下面这段完整复制给 AI 编程工具即可开始开发。

```text
你现在要从 0 到 1 开发一个 Web App，项目名称是“Agent 智能体工作流平台”。

目标：
构建一个 Agent 工厂 + 工作流流水线系统。用户可以创建 Agent 模板，基于模板创建具体 Agent，把多个 Agent 组成顺序工作流，然后输入任务并运行，系统依次调用每个 Agent，把上一步输出传给下一步，最后保存完整运行记录和最终结果。

技术栈：
- Next.js + React + TypeScript
- Tailwind CSS
- Prisma + SQLite
- 使用环境变量管理 AI API Key
- 封装 ModelProvider，不要把模型调用散落在业务代码中

第一版 MVP 必须实现：
1. Agent 模板 CRUD
2. Agent CRUD
3. 工作流 CRUD
4. 工作流步骤管理，支持顺序执行
5. 输入任务运行工作流
6. 保存 Run 和 RunStep
7. 查看运行列表和运行详情
8. 默认 seed 数据，包括选题 Agent、脚本 Agent、审核 Agent、总结 Agent，以及一个短视频内容生产流水线
9. API Key 缺失、模型调用失败、返回为空时要有明确错误处理

页面：
- `/` 控制台首页
- `/templates` 模板列表
- `/templates/new` 新建模板
- `/templates/[id]` 模板详情/编辑
- `/agents` Agent 列表
- `/agents/new` 新建 Agent
- `/agents/[id]` Agent 详情/编辑
- `/workflows` 工作流列表
- `/workflows/new` 新建工作流
- `/workflows/[id]/edit` 编辑工作流步骤
- `/workflows/[id]/run` 运行工作流
- `/runs` 运行记录列表
- `/runs/[id]` 运行详情

数据模型：
请使用 Prisma 创建以下核心模型：
- AgentTemplate
- Agent
- Workflow
- WorkflowStep
- Run
- RunStep

字段请包含：
AgentTemplate：id, name, description, systemPrompt, inputSchema, outputSchema, constraints, createdAt, updatedAt
Agent：id, templateId, name, role, goal, systemPrompt, inputSpec, outputSpec, forbiddenRules, qualityCriteria, createdAt, updatedAt
Workflow：id, name, description, createdAt, updatedAt
WorkflowStep：id, workflowId, agentId, name, description, order, createdAt, updatedAt
Run：id, workflowId, title, userGoal, userContext, status, finalOutput, errorMessage, createdAt, updatedAt
RunStep：id, runId, workflowStepId, agentId, order, status, input, output, errorMessage, startedAt, finishedAt, createdAt, updatedAt

运行逻辑：
1. 用户在工作流运行页输入 title、userGoal、userContext。
2. 系统创建 Run，状态为 pending。
3. 系统根据 WorkflowStep 创建 RunStep。
4. Run 状态改为 running。
5. 按 WorkflowStep.order 从小到大执行。
6. 每一步组装当前 Agent 的 system prompt、任务输入、前面所有步骤输出。
7. 调用 ModelProvider.generate。
8. 成功则保存 output，RunStep 状态为 completed。
9. 失败则保存 errorMessage，RunStep 状态为 failed，Run 状态为 failed，并停止后续步骤。
10. 全部成功后，Run 状态为 completed，最后一步输出写入 Run.finalOutput。

Prompt 组装要求：
每个 Agent 只完成当前步骤，不要假装完成其他步骤。
每次调用时包含：
- Agent 角色
- Agent 目标
- 系统提示词
- 输入要求
- 输出要求
- 禁止行为
- 质量标准
- 用户原始任务
- 前面步骤输出

UI 要求：
- 做成效率工具，不做营销落地页。
- 首页直接是控制台。
- 使用清晰的导航、表格、表单、详情页和状态徽标。
- pending 灰色，running 蓝色，completed 绿色，failed 红色。
- 长文本输出需要换行或滚动，不要撑破页面。

安全要求：
- 不要把 API Key 写死到代码中。
- 不要在前端暴露 API Key。
- 不要在日志中打印密钥。
- `.env.local` 不要提交。

验收标准：
- `npm install` 后可以安装依赖。
- `npx prisma migrate dev` 可以创建数据库。
- `npm run dev` 可以启动项目。
- 用户可以创建模板、Agent、工作流。
- 用户可以运行默认短视频工作流。
- 运行完成后可以查看每一步输入输出和最终结果。
- 模型调用失败时页面显示错误，不崩溃。

请按以下阶段开发：
1. 初始化项目和基础布局。
2. 创建 Prisma schema 和 seed。
3. 实现 CRUD API。
4. 实现页面和表单。
5. 实现 ModelProvider、PromptBuilder、WorkflowEngine。
6. 实现运行记录。
7. 做最终验收和修复。

不要实现第一版范围外的复杂功能，比如拖拽画布、多用户权限、并行执行、队列系统、Agent 市场、支付系统。
请优先完成一个稳定可运行的 MVP。
```

---

## 17. 开发完成后的交付说明

开发完成后，应提供：

- 项目启动命令
- 环境变量示例
- 数据库初始化命令
- 默认账号说明，如第一版没有账号系统则明确说明
- 已完成的功能列表
- 未完成但计划中的功能列表
- 已知问题
- 验收结果

推荐 README 内容：

```text
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

然后打开：

```text
http://localhost:3000
```

---

## 18. 最终判断标准

这个 MVP 不追求功能多，而追求一个完整闭环：

```text
创建 Agent -> 组合工作流 -> 输入任务 -> 自动执行 -> 保存过程 -> 查看结果
```

只要这个闭环稳定跑通，第一版就算成功。

