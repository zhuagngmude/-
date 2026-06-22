const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "等待中", className: "status-pending" },
  running: { label: "运行中", className: "status-running" },
  completed: { label: "已完成", className: "status-completed" },
  failed: { label: "失败", className: "status-failed" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusMap[status] || statusMap.pending;
  return (
    <span className={`status-badge ${config.className}`}>{config.label}</span>
  );
}

const statusTextMap: Record<string, string> = {
  pending: "等待中",
  running: "运行中",
  completed: "已完成",
  failed: "失败",
};

export function statusText(status: string): string {
  return statusTextMap[status] || status;
}
