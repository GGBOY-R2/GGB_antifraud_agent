"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  Drama,
  HandCoins,
  Package,
  Banknote,
  SendHorizonal,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ChatMessageItem, ThinkingBubble } from "@/components/chat-message";
import type { ChatMessage } from "@/lib/types";

/** 4 个常见诈骗场景快捷引导卡片 */
const QUICK_SCENARIOS = [
  {
    icon: Drama,
    emoji: "🎭",
    label: "冒充领导诈骗",
    text: "接到自称领导的微信视频，要求紧急转账 100 万",
  },
  {
    icon: HandCoins,
    emoji: "💰",
    label: "刷单返利诈骗",
    text: "兼职刷单做任务，提现时提示账户冻结要交解冻费",
  },
  {
    icon: Package,
    emoji: "📦",
    label: "冒充客服诈骗",
    text: "客服打来电话说快递丢失，让我开屏幕共享退款",
  },
  {
    icon: Banknote,
    emoji: "💸",
    label: "贷款逾期诈骗",
    text: "收到陌生短信，说我有高额贷款逾期需要点击链接处理",
  },
] as const;

interface ChatBoxProps {
  messages: ChatMessage[];
  loading: boolean;
  onSend: (text: string) => void;
}

/** 中间主对话区：状态栏 + 消息列表（含空状态）+ 底部输入框 */
export function ChatBox({ messages, loading, onSend }: ChatBoxProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = messages.length === 0;

  /* 新消息 / loading 变化时自动滚动到底部 */
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const submit = useCallback(
    (text: string) => {
      const value = text.trim();
      if (!value || loading) return;
      onSend(value);
      setInput("");
      textareaRef.current?.focus();
    },
    [loading, onSend]
  );

  /** Enter 发送，Shift + Enter 换行 */
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(input);
    }
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      {/* 顶部 Status Bar */}
      <header className="flex h-14 shrink-0 items-center justify-center border-b bg-white/70 px-4 backdrop-blur">
        <div className="flex items-center gap-2.5 rounded-full border bg-white px-4 py-1.5 shadow-sm">
          <span className="pulse-dot" />
          <span className="text-sm font-medium text-slate-700">
            AI 研判终端 · 知识库/联网检索已激活
          </span>
        </div>
      </header>

      {/* 对话内容区 */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
          {isEmpty ? (
            <EmptyState onPick={submit} disabled={loading} />
          ) : (
            <>
              {messages.map((m) => (
                <ChatMessageItem key={m.id} message={m} />
              ))}
              {loading && <ThinkingBubble />}
            </>
          )}
        </div>
      </div>

      {/* 底部输入框 */}
      <footer className="shrink-0 border-t bg-white/80 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 pb-3 pt-3">
          <div className="flex items-end gap-2 rounded-2xl border bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="请详细描述你遇到的可疑经历，例如对方的身份、要求、转账方式等...（Enter 发送，Shift + Enter 换行）"
              rows={2}
              className="min-h-[52px] max-h-40 flex-1 resize-none border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={loading}
            />
            <Button
              size="icon"
              className="h-10 w-10 shrink-0 rounded-xl"
              onClick={() => submit(input)}
              disabled={loading || !input.trim()}
              aria-label="发送"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <SendHorizonal className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            AI 分析仅供防范参考，紧急情况请直接拨打{" "}
            <span className="font-semibold text-foreground">110</span> 或{" "}
            <span className="font-semibold text-foreground">96110</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

/** 初始空状态：欢迎语 + 4 个快捷场景卡片 */
function EmptyState({
  onPick,
  disabled,
}: {
  onPick: (text: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-8 py-10 md:py-16">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-200">
          <ShieldCheck className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          你好！我是你的 24 小时反诈 AI 研判助手
        </h2>
        <p className="max-w-md text-sm leading-6 text-muted-foreground">
          描述你遇到的可疑电话、短信或转账要求，我将结合真实案例知识库为你实时研判风险。
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {QUICK_SCENARIOS.map((s) => (
          <Card
            key={s.label}
            role="button"
            tabIndex={0}
            onClick={() => !disabled && onPick(s.text)}
            onKeyDown={(e) =>
              e.key === "Enter" && !disabled && onPick(s.text)
            }
            className="cursor-pointer transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
          >
            <CardContent className="flex items-start gap-3 p-4">
              <span className="text-2xl leading-none">{s.emoji}</span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">
                  {s.label}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  “{s.text}”
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
