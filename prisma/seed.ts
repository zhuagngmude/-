import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 清空旧数据（保留顺序避免外键冲突）
  await prisma.runStep.deleteMany();
  await prisma.run.deleteMany();
  await prisma.workflowStep.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.agentTemplate.deleteMany();

  // 1. Agent 模板
  const topicTemplate = await prisma.agentTemplate.create({
    data: {
      name: "选题 Agent 模板",
      description: "根据任务目标生成多个选题方向，输出标题、受众、切入角度、推荐理由。",
      systemPrompt:
        "你是一名内容选题专家。根据用户给定的主题和受众，输出 3 个差异化的选题方向，每个选题包含标题、目标受众、切入角度和推荐理由。",
      inputSchema: "主题、受众、平台（可选）",
      outputSchema: "3 个选题，每个选题包含：标题、受众、切入角度、推荐理由",
      constraints: "选题之间要有明显差异，不要雷同。",
    },
  });

  const scriptTemplate = await prisma.agentTemplate.create({
    data: {
      name: "脚本 Agent 模板",
      description: "把选题扩展成视频脚本、文案或结构化内容。",
      systemPrompt:
        "你是一名短视频脚本作者。根据选题和受众，输出一条结构完整的短视频脚本，包含开头、正文分段和结尾，并给出镜头建议。",
      inputSchema: "选题结果、目标时长、受众",
      outputSchema: "短视频脚本：标题、分段正文、镜头建议、注意事项",
      constraints: "脚本要口语化，适合 60 秒内讲完。",
    },
  });

  const reviewTemplate = await prisma.agentTemplate.create({
    data: {
      name: "审核 Agent 模板",
      description: "检查内容是否清晰、可执行、有风险，并给出修改建议。",
      systemPrompt:
        "你是一名内容审核员。检查脚本或方案是否清晰、可信、可执行，输出问题清单、修改建议和是否通过的结论。",
      inputSchema: "脚本或方案",
      outputSchema: "问题清单、修改建议、是否通过（通过/不通过）",
      constraints: "保持客观，不要无理由否定。",
    },
  });

  const summaryTemplate = await prisma.agentTemplate.create({
    data: {
      name: "总结 Agent 模板",
      description: "整合前面所有结果，输出最终交付物。",
      systemPrompt:
        "你是一名内容主编。整合前面所有步骤的输出，输出最终交付版本、内容摘要和下一步建议。",
      inputSchema: "前面所有步骤的输出",
      outputSchema: "最终版本、摘要、下一步建议",
      constraints: "最终版本要可以直接使用，不要再让用户自己拼接。",
    },
  });

  const renderTemplate = await prisma.agentTemplate.create({
    data: {
      name: "视频渲染 Agent 模板",
      description: "把最终脚本转换为带时间轴的字幕分镜数据，供前端渲染动画视频。",
      systemPrompt:
        '你是一个视频分镜导演。收到最终脚本后，把它拆分为分镜序列。\n\n你必须输出一个严格的 JSON 数组，格式如下：\n\n[\n  {\n    "start": 0,\n    "duration": 5,\n    "title": "开头",\n    "text": "口播文字（15字以内）",\n    "caption": "屏幕底部大字",\n    "visual": "画面描述"\n  },\n  ...\n]\n\n规则：\n- start 从 0 开始累加，duration 建议 3~8 秒。\n- text 是口播念白，每条 15 字以内。\n- caption 是屏幕中间展示的大字（精选关键词）。\n- visual 是背景画面描述。\n- 总时长不超过 60 秒。\n- 只输出 JSON，不要任何其他文字。',
      inputSchema: "最终脚本",
      outputSchema: "JSON 分镜数组：[{start, duration, title, text, caption, visual}]",
      constraints: "只输出纯 JSON 数组，不要 markdown 代码块包裹。",
    },
  });

  // 2. 具体 Agent
  const topicAgent = await prisma.agent.create({
    data: {
      templateId: topicTemplate.id,
      name: "选题 Agent",
      role: "内容选题专家",
      goal: "根据任务目标生成 3 个差异化选题方向。",
      systemPrompt: topicTemplate.systemPrompt,
      inputSpec: "主题、受众、平台（可选）",
      outputSpec: "3 个选题，每个选题包含：标题、受众、切入角度、推荐理由",
      forbiddenRules: "不要输出与主题无关的选题；不要输出雷同选题。",
      qualityCriteria: "选题差异明显、切入角度清晰、推荐理由有说服力。",
    },
  });

  const scriptAgent = await prisma.agent.create({
    data: {
      templateId: scriptTemplate.id,
      name: "脚本 Agent",
      role: "短视频脚本作者",
      goal: "把选题扩展成一条 60 秒短视频脚本。",
      systemPrompt: scriptTemplate.systemPrompt,
      inputSpec: "选题结果、目标时长、受众",
      outputSpec: "短视频脚本：标题、分段正文、镜头建议、注意事项",
      forbiddenRules: "不要输出超过 60 秒讲不完的内容；不要使用生僻词。",
      qualityCriteria: "口语化、结构清晰、镜头建议可执行。",
    },
  });

  const reviewAgent = await prisma.agent.create({
    data: {
      templateId: reviewTemplate.id,
      name: "审核 Agent",
      role: "内容审核员",
      goal: "检查脚本是否清晰、可信、可执行。",
      systemPrompt: reviewTemplate.systemPrompt,
      inputSpec: "脚本或方案",
      outputSpec: "问题清单、修改建议、是否通过",
      forbiddenRules: "不要无理由否定；不要修改原文。",
      qualityCriteria: "问题清单具体、修改建议可执行、结论明确。",
    },
  });

  const summaryAgent = await prisma.agent.create({
    data: {
      templateId: summaryTemplate.id,
      name: "总结 Agent",
      role: "内容主编",
      goal: "整合前面所有步骤输出最终交付版本。",
      systemPrompt: summaryTemplate.systemPrompt,
      inputSpec: "前面所有步骤的输出",
      outputSpec: "最终版本、摘要、下一步建议",
      forbiddenRules: "不要让用户自己拼接内容；不要遗漏审核意见。",
      qualityCriteria: "最终版本可直接使用、摘要简洁、下一步建议具体。",
    },
  });

  const renderAgent = await prisma.agent.create({
    data: {
      templateId: renderTemplate.id,
      name: "视频渲染 Agent",
      role: "视频分镜导演",
      goal: "把最终脚本转换为带时间轴的分镜 JSON，供前端渲染动画视频。",
      systemPrompt: renderTemplate.systemPrompt,
      inputSpec: "最终脚本",
      outputSpec: "JSON 分镜数组：[{start, duration, title, text, caption, visual}]",
      forbiddenRules: "只输出纯 JSON 数组，不要 markdown 代码块包裹；不要输出任何解释。",
      qualityCriteria: "JSON 格式合法、分镜时间合理、每段 caption 浓缩要点。",
    },
  });

  // 3. 默认工作流：短视频内容生产流水线
  const workflow = await prisma.workflow.create({
    data: {
      name: "短视频内容生产流水线",
      description: "从选题到视频渲染的完整流水线：选题 -> 脚本 -> 审核 -> 总结 -> 视频渲染。",
      steps: {
        create: [
          {
            name: "选题",
            description: "根据任务目标生成 3 个选题方向。",
            order: 0,
            agentId: topicAgent.id,
          },
          {
            name: "脚本",
            description: "把选题扩展成短视频脚本。",
            order: 1,
            agentId: scriptAgent.id,
          },
          {
            name: "审核",
            description: "检查脚本是否清晰、可执行。",
            order: 2,
            agentId: reviewAgent.id,
          },
          {
            name: "总结",
            description: "整合所有结果输出最终交付版本。",
            order: 3,
            agentId: summaryAgent.id,
          },
          {
            name: "视频渲染",
            description: "把最终脚本转为分镜 JSON。",
            order: 4,
            agentId: renderAgent.id,
          },
        ],
      },
    },
  });

  console.log("Seed 完成：");
  console.log(`  - 5 个 Agent 模板`);
  console.log(`  - 5 个 Agent`);
  console.log(`  - 1 个工作流：${workflow.name}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
