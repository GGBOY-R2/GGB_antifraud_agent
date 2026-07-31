/** 单条聊天消息 */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** 是否为错误提示气泡 */
  isError?: boolean;
  createdAt: number;
}

/** 一次会话（研判记录） */
export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

/** 反诈资讯案例 */
export interface NewsCase {
  id: string;
  title: string;
  category: string;
  case_detail: string;
  official_advice: string;
}
