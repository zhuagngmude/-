// 前端调用的轻量 fetch 封装
export async function api<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      (data && (data.error || data.message)) ||
      `请求失败：${res.status} ${res.statusText}`;
    throw new Error(message);
  }

  return data as T;
}
