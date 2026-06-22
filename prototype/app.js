const pageTitles = {
  dashboard: "控制台",
  agents: "Agent",
  workflows: "工作流",
  runs: "运行记录",
  docs: "项目文档",
};

const simulatedSteps = [
  {
    name: "选题 Agent",
    output:
      "推荐选题：为什么别人用 Agent 工作流做视频和项目？\n切入角度：把 AI 从聊天工具变成可复用流水线。\n目标受众：刚开始接触 AI 自动化的新手。",
  },
  {
    name: "脚本 Agent",
    output:
      "脚本结构：\n1. 开头：你是不是也看到别人用一堆 Agent 做项目？\n2. 解释：本质是把复杂任务拆成固定步骤。\n3. 示例：选题、脚本、审核、总结依次执行。\n4. 结尾：先做一个最小流水线，跑通闭环。",
  },
  {
    name: "审核 Agent",
    output:
      "审核结果：通过。\n建议：减少抽象词，多用“上一步输出传给下一步”这种直观表达。\n风险：不要承诺全自动替代人，强调关键节点可人工确认。",
  },
  {
    name: "总结 Agent",
    output:
      "最终交付：一条 60 秒短视频脚本，主题清楚，适合新手理解 Agent 工作流的价值。可继续扩展封面标题和发布文案。",
  },
];

const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const pageTitle = document.querySelector("#page-title");
const runButton = document.querySelector("#run-btn");
const quickRunButton = document.querySelector("#quick-run-btn");
const runLog = document.querySelector("#run-log");
const runStatus = document.querySelector("#run-status");
const runCount = document.querySelector("#run-count");
const runList = document.querySelector("#run-list");
const taskTitle = document.querySelector("#task-title");

let isRunning = false;
let count = 12;

function switchView(viewId) {
  navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewId);
  });

  views.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });

  pageTitle.textContent = pageTitles[viewId] || "控制台";
}

function setRunStatus(text, className) {
  runStatus.textContent = text;
  runStatus.className = `status-badge ${className}`;
}

function createLogStep(step, index, statusClass) {
  const node = document.createElement("article");
  node.className = "log-step";
  node.innerHTML = `
    <header>
      <strong>${String(index + 1).padStart(2, "0")} ${step.name}</strong>
      <span class="status-badge ${statusClass}">${statusClass}</span>
    </header>
    <pre>${step.output}</pre>
  `;
  return node;
}

function addRunRecord() {
  const item = document.createElement("article");
  item.className = "run-item";
  item.innerHTML = `
    <div>
      <strong>${taskTitle.value || "未命名任务"}</strong>
      <p>短视频内容生产流水线</p>
    </div>
    <span class="status-badge completed">completed</span>
  `;
  runList.prepend(item);
}

async function runWorkflow() {
  if (isRunning) return;

  isRunning = true;
  runButton.disabled = true;
  quickRunButton.disabled = true;
  runLog.innerHTML = "";
  setRunStatus("运行中", "running");

  for (let index = 0; index < simulatedSteps.length; index += 1) {
    const pendingNode = createLogStep(
      {
        name: simulatedSteps[index].name,
        output: "正在接收上一步输出并生成结果...",
      },
      index,
      "running",
    );
    runLog.appendChild(pendingNode);

    await new Promise((resolve) => setTimeout(resolve, 650));
    pendingNode.replaceWith(createLogStep(simulatedSteps[index], index, "completed"));
  }

  count += 1;
  runCount.textContent = count;
  addRunRecord();
  setRunStatus("已完成", "completed");
  runButton.disabled = false;
  quickRunButton.disabled = false;
  isRunning = false;
}

navItems.forEach((item) => {
  item.addEventListener("click", () => switchView(item.dataset.view));
});

runButton.addEventListener("click", runWorkflow);
quickRunButton.addEventListener("click", () => {
  switchView("dashboard");
  runWorkflow();
});
