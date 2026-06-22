# 给 AI 编程工具的一次性开发说明

你现在接手的项目目录是：

```text
F:\agent-workflow-platform
```

请先阅读这两个文件：

```text
README.md
agent-workflow-platform-spec.md
```

当前目录里已经有一个静态 UI 原型：

```text
index.html
styles.css
app.js
```

这个原型不是最终项目，只是视觉和交互参考。你的任务是把它升级成一个完整可运行的 MVP Web App。

## 目标

开发一个“Agent 智能体工作流平台”：

- 用户可以创建 Agent 模板。
- 用户可以基于模板创建具体 Agent。
- 用户可以创建工作流。
- 用户可以把多个 Agent 按顺序组成流水线。
- 用户可以输入任务并运行工作流。
- 系统依次调用每个 Agent。
- 上一步输出会传给下一步。
- 系统保存每一步输入、输出、状态和错误。
- 用户可以查看完整运行记录。

## 推荐技术栈

请使用：

- Next.js
- React
- TypeScript
- Tailwind CSS
- Prisma
- SQLite

不要第一版就做复杂功能：

- 不做登录权限
- 不做支付
- 不做 Agent 市场
- 不做拖拽画布
- 不做并行执行
- 不做队列系统
- 不做向量数据库

第一版只做稳定闭环。

## 重要开发要求

1. 不要丢掉当前 UI 原型的产品感觉。
2. 可以重写为 Next.js 结构，但要保留现有核心页面：
   - 控制台
   - Agent
   - 工作流
   - 运行记录
   - 项目文档或帮助页
3. 必须实现真实数据持久化，不要只用前端假数据。
4. 必须封装模型调用，不要把 AI SDK 调用散落在页面组件里。
5. 必须使用环境变量读取 API Key，不要写死密钥。
6. 缺少 API Key 时，页面要显示清晰提示。
7. 模型调用失败时，Run 状态要变成 failed，并保存错误信息。

## 建议实施步骤

请按顺序执行：

1. 备份或保留当前静态原型。
2. 初始化 Next.js + TypeScript + Tailwind 项目。
3. 配置 Prisma + SQLite。
4. 创建数据模型：
   - AgentTemplate
   - Agent
   - Workflow
   - WorkflowStep
   - Run
   - RunStep
5. 创建 seed 数据：
   - 选题 Agent
   - 脚本 Agent
   - 审核 Agent
   - 总结 Agent
   - 短视频内容生产流水线
6. 实现 CRUD API。
7. 实现页面：
   - `/`
   - `/templates`
   - `/agents`
   - `/workflows`
   - `/workflows/[id]/run`
   - `/runs`
   - `/runs/[id]`
8. 实现：
   - `ModelProvider`
   - `PromptBuilder`
   - `WorkflowEngine`
9. 跑通一次真实工作流。
10. 做验收，修复错误。

## 必须交付

完成后请确保以下命令可用：

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

打开：

```text
http://localhost:3000
```

## 环境变量

创建 `.env.local`，字段参考 `.env.example`。

```env
AI_PROVIDER=openai
OPENAI_API_KEY=用户自己填写
OPENAI_MODEL=gpt-4.1-mini
DATABASE_URL="file:./dev.db"
```

如果用户没有 API Key，仍然要让系统可以打开页面；只有运行真实工作流时提示缺少配置。

## 验收标准

必须满足：

- 可以创建 Agent 模板。
- 可以创建 Agent。
- 可以创建工作流。
- 可以给工作流添加至少 3 个步骤。
- 可以运行默认短视频工作流。
- 可以查看每一步输入和输出。
- 可以查看最终结果。
- 刷新页面后数据不丢失。
- API Key 缺失时有明确提示。
- 模型调用失败时页面不崩溃。

## 主要规格来源

详细规格以这个文件为准：

```text
agent-workflow-platform-spec.md
```

如果本文和规格文档有冲突，以规格文档为准。

