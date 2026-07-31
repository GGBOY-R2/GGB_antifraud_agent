"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ShieldCheck, User, AlertTriangle } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

interface ChatMessageItemProps {
  message: ChatMessage;
}

/** 单条消息气泡：用户右对齐（品牌色），AI 警官左对齐（Markdown 渲染） */
export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex w-full gap-3 animate-fade-in-up",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* 头像 */}
      <Avatar className="h-9 w-9 shrink-0 border shadow-sm">
        <AvatarFallback
          className={cn(
            isUser
              ? "bg-primary text-primary-foreground"
              : message.isError
                ? "bg-destructive/10 text-destructive"
                : "bg-blue-950 text-blue-100"
          )}
        >
          {isUser ? (
            <User className="h-4 w-4" />
          ) : message.isError ? (
            <AlertTriangle className="h-4 w-4" />
          ) : (
            <ShieldCheck className="h-5 w-5" />
          )}
        </AvatarFallback>
      </Avatar>

      {/* 气泡主体 */}
      <div
        className={cn(
          "flex max-w-[85%] flex-col gap-1 md:max-w-[75%]",
          isUser ? "items-end" : "items-start"
        )}
      >
        <span className="px-1 text-xs text-muted-foreground">
          {isUser ? "我" : "AI 反诈警官"}
        </span>

        {isUser ? (
          <div className="whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-7 text-primary-foreground shadow-sm">
            {message.content}
          </div>
        ) : (
          <div
            className={cn(
              "rounded-2xl rounded-tl-sm border bg-card px-4 py-3 shadow-sm",
              message.isError && "border-destructive/40 bg-destructive/5"
            )}
          >
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** AI 研判中的 Loading 气泡（打字点 + 提示文案） */
export function ThinkingBubble() {
  return (
    <div className="flex w-full gap-3 animate-fade-in-up">
      <Avatar className="h-9 w-9 shrink-0 border shadow-sm">
        <AvatarFallback className="bg-blue-950 text-blue-100">
          <ShieldCheck className="h-5 w-5" />
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-1">
        <span className="px-1 text-xs text-muted-foreground">
          AI 反诈警官
        </span>
        <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border bg-card px-4 py-3 shadow-sm">
          <div className="flex items-center gap-1">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
          <span className="text-sm text-muted-foreground">
            AI 警官正在检索案例并分析研判中...
          </span>
        </div>
      </div>
    </div>
  );
}
