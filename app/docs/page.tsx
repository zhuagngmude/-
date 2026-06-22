import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export default function DocsPage() {
  return (
    <>
      <PageHeader
        eyebrow="项目文档"
        title="项目文档"
        description="平台使用说明和规格文档。"
      />

      <section className="panel max-w-3xl">
        <h2 className="text-lg font-bold m-0 mb-2">平台简介</h2>
        <p className="text-brand-muted leading-relaxed m-0 mb-6">
          Agent 智能体工作流平台是一个“Agent 工厂 + 工作流流水线”系统。
          你可以创建不同功能的 Agent，把多个 Agent 串成顺序流水线，
          输入任务后系统依次调用每个 Agent，把上一步输出传给下一步，并保存完整运行记录。
        </p>

        <h2 className="text-lg font-bold m-0 mb-2">核心概念</h2>
        <ul className="text-brand-muted leading-relaxed m-0 mb-6 pl-5 list-disc space-y-1.5">
          <li><strong className="text-brand-text">Agent 模板</strong>：可复用的 Agent 蓝图，包含默认提示词和输入输出格式。</li>
          <li><strong className="text-brand-text">Agent</strong>：基于模板创建的具体智能体，有明确角色、目标和约束。</li>
          <li><strong className="text-brand-text">工作流</strong>：把多个 Agent 按顺序组合成流水线。</li>
          <li><strong className="text-brand-text">运行记录</strong>：每次运行都保存每一步的输入、输出、状态和错误。</li>
        </ul>

        <h2 className="text-lg font-bold m-0 mb-2">快速开始</h2>
        <ol className="text-brand-muted leading-relaxed m-0 mb-6 pl-5 list-decimal space-y-1.5">
          <li>在 <Link className="text-brand-blue font-bold" href="/templates">Agent 模板</Link> 页面创建模板（或使用默认模板）。</li>
          <li>在 <Link className="text-brand-blue font-bold" href="/agents">Agent</Link> 页面基于模板创建具体 Agent。</li>
          <li>在 <Link className="text-brand-blue font-bold" href="/workflows">工作流</Link> 页面创建工作流，添加步骤并绑定 Agent。</li>
          <li>在工作流列表点击“运行”，输入任务目标。</li>
          <li>在 <Link className="text-brand-blue font-bold" href="/runs">运行记录</Link> 查看每一步输入输出和最终结果。</li>
        </ol>

        <h2 className="text-lg font-bold m-0 mb-2">默认数据</h2>
        <p className="text-brand-muted leading-relaxed m-0 mb-2">
          系统初始化时已注入以下种子数据，可以直接运行：
        </p>
        <ul className="text-brand-muted leading-relaxed m-0 mb-6 pl-5 list-disc space-y-1.5">
          <li>4 个 Agent 模板：选题、脚本、审核、总结</li>
          <li>4 个对应的具体 Agent</li>
          <li>1 个工作流：短视频内容生产流水线（选题 → 脚本 → 审核 → 总结）</li>
        </ul>

        <h2 className="text-lg font-bold m-0 mb-2">配置 AI 模型</h2>
        <p className="text-brand-muted leading-relaxed m-0 mb-2">
          在项目根目录的 <code className="px-1.5 py-0.5 rounded bg-brand-panel2 text-brand-text">.env.local</code> 中填写：</p>
        <p className="text-sm text-brand-muted mb-2">方式一：DeepSeek（推荐，国内访问快）</p>
        <pre className="m-0 mb-4 p-4 rounded-lg bg-brand-panel2 border border-brand-line text-slate-700 text-sm overflow-auto">
{`AI_PROVIDER=deepseek
DEEPSEEK_API_KEY=sk-你的DeepSeek密钥
DATABASE_URL="file:./dev.db"`}
        </pre>
        <p className="text-sm text-brand-muted mb-2">方式二：OpenAI</p>
        <pre className="m-0 mb-6 p-4 rounded-lg bg-brand-panel2 border border-brand-line text-slate-700 text-sm overflow-auto">
{`AI_PROVIDER=openai
OPENAI_API_KEY=sk-你的OpenAI密钥
DATABASE_URL="file:./dev.db"`}
        </pre>
        <p className="text-brand-muted leading-relaxed m-0">
          没有配置 API Key 时，页面仍可正常浏览和 CRUD，只有运行工作流时会提示缺少配置。
        </p>

        <h2 className="text-lg font-bold m-0 mb-2 mt-6">完整规格文档</h2>
        <p className="text-brand-muted leading-relaxed m-0 mb-3">
          完整的产品规格、数据模型、API 设计和验收清单请查看：
        </p>
        <div className="p-4 rounded-lg bg-brand-panel2 border border-brand-line">
          <p className="m-0 text-sm text-brand-muted">规格文档</p>
          <p className="m-0 mt-1 font-bold">agent-workflow-platform-spec.md</p>
        </div>
      </section>
    </>
  );
}
