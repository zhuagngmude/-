# Agent 智能体工作流平台

这是一个 Agent 工厂 / 工作流流水线项目交付包。

当前已经包含：

- 可打开的前端 UI 原型
- 完整项目规格文档
- 给其他 AI 编程工具的一次性开发提示
- 本地预览命令

## 当前目录

```text
F:\agent-workflow-platform
```

## 快速预览 UI 原型

推荐命令：

```bash
npm install
npm run preview
```

打开：

```text
http://127.0.0.1:5191/index.html
```

如果不想安装依赖，也可以直接用 Python：

```bash
python -m http.server 5191 --bind 127.0.0.1
```

## 文件说明

```text
index.html                         静态 UI 原型入口
styles.css                         UI 样式
app.js                             前端交互和模拟 Agent 运行
agent-workflow-platform-spec.md    完整项目规格书
AI-RUN-THIS.md                     发给其他 AI 的一键开发说明
.env.example                       环境变量示例
package.json                       本地预览命令
agentflow-ui-preview.png           桌面截图
agentflow-ui-mobile.png            手机截图
```

## 当前原型能做什么

- 查看控制台
- 查看 Agent 页面
- 查看工作流页面
- 查看运行记录页面
- 打开项目文档页面
- 点击“开始运行”，模拟 4 个 Agent 顺序协作

## 下一步目标

让其他 AI 按 `AI-RUN-THIS.md` 和 `agent-workflow-platform-spec.md`，把当前静态原型升级成完整 Web App：

- Next.js + React + TypeScript
- Tailwind CSS
- Prisma + SQLite
- Agent 模板管理
- Agent 管理
- 工作流管理
- 工作流真实运行
- 运行记录保存
- AI API 接入

## 敏感信息规则

- 不要把 API Key 写进代码。
- 使用 `.env.local` 保存真实密钥。
- `.env.local` 不要提交。
- `.env.example` 只放示例字段。
