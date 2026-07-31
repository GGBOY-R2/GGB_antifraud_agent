import type { NewsCase } from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, "") ||
  "http://localhost:8000";

export const NETWORK_ERROR_MESSAGE =
  "⚠️ **网络连接异常**\n\n无法连接到 AI 研判服务，请确保后端服务已启动在 **8000 端口**（`http://localhost:8000`），然后重试。";

interface ChatResponse {
  status: "success" | "error";
  reply: string;
}

interface NewsResponse {
  status: "success" | "error";
  count: number;
  data: NewsCase[];
}

/** 发送用户消息，获取 AI 警官研判结果（Markdown 文本） */
export async function sendChatMessage(message: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) {
    throw new Error(`后端返回异常状态码：${res.status}`);
  }
  const data: ChatResponse = await res.json();
  if (data.status !== "success") {
    throw new Error(data.reply || "AI 警官暂时无法完成研判，请稍后重试。");
  }
  return data.reply;
}

/** 获取反诈预警资讯列表 */
export async function fetchNews(): Promise<NewsCase[]> {
  const res = await fetch(`${API_BASE}/api/news`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`后端返回异常状态码：${res.status}`);
  }
  const data: NewsResponse = await res.json();
  if (data.status !== "success") {
    throw new Error("资讯数据获取失败");
  }
  return data.data;
}
