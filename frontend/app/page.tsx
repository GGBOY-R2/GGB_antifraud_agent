"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Sidebar } from "@/components/sidebar";
import { ChatBox } from "@/components/chat-box";
import { sendChatMessage, NETWORK_ERROR_MESSAGE } from "@/lib/api";
import {
  generateId,
  loadActiveSessionId,
  loadSessions,
  saveActiveSessionId,
  saveSessions,
} from "@/lib/storage";
import type { ChatMessage, ChatSession } from "@/lib/types";

export default function HomePage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const loadingRef = useRef(false);

  /* ---------- 初始化：从 localStorage 恢复历史会话 ---------- */
  useEffect(() => {
    const stored = loadSessions();
    setSessions(stored);
    const activeId = loadActiveSessionId();
    if (activeId && stored.some((s) => s.id === activeId)) {
      setActiveSessionId(activeId);
    }
    setHydrated(true);
  }, []);

  /* ---------- 会话变更时同步持久化 ---------- */
  useEffect(() => {
    if (hydrated) saveSessions(sessions);
  }, [sessions, hydrated]);

  useEffect(() => {
    if (hydrated) saveActiveSessionId(activeSessionId);
  }, [activeSessionId, hydrated]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? null;

  /* ---------- 新建研判：重置到初始空状态 ---------- */
  const handleNewChat = useCallback(() => {
    setActiveSessionId(null);
    setMobileOpen(false);
  }, []);

  const handleSelectSession = useCallback((id: string) => {
    setActiveSessionId(id);
    setMobileOpen(false);
  }, []);

  const handleDeleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeSessionId === id) setActiveSessionId(null);
    },
    [activeSessionId]
  );

  /* ---------- 发送消息 + 调用后端研判 ---------- */
  const handleSend = useCallback(
    async (text: string) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);

      const now = Date.now();
      const userMessage: ChatMessage = {
        id: generateId(),
        role: "user",
        content: text,
        createdAt: now,
      };

      /* 确定目标会话：无激活会话则新建 */
      let targetId = activeSessionId;
      if (!targetId || !sessions.some((s) => s.id === targetId)) {
        targetId = generateId();
        const title = text.length > 18 ? `${text.slice(0, 18)}…` : text;
        const newSession: ChatSession = {
          id: targetId,
          title,
          messages: [userMessage],
          createdAt: now,
          updatedAt: now,
        };
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(targetId);
      } else {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetId
              ? {
                  ...s,
                  messages: [...s.messages, userMessage],
                  updatedAt: now,
                }
              : s
          )
        );
      }

      /* 请求后端研判 */
      let reply: string;
      let isError = false;
      try {
        reply = await sendChatMessage(text);
      } catch (err) {
        isError = true;
        reply =
          err instanceof TypeError
            ? NETWORK_ERROR_MESSAGE
            : `⚠️ **研判失败**\n\n${
                err instanceof Error ? err.message : "未知错误，请稍后重试。"
              }`;
      }

      const aiMessage: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: reply,
        isError,
        createdAt: Date.now(),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetId
            ? {
                ...s,
                messages: [...s.messages, aiMessage],
                updatedAt: Date.now(),
              }
            : s
        )
      );

      loadingRef.current = false;
      setLoading(false);
    },
    [activeSessionId, sessions]
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* ---------- 桌面端固定侧边栏 ---------- */}
      <aside className="hidden h-full w-[280px] shrink-0 md:block">
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          onNewChat={handleNewChat}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
        />
      </aside>

      {/* ---------- 主区域 ---------- */}
      <main className="relative flex h-full min-w-0 flex-1 flex-col">
        {/* 移动端顶部栏（抽屉入口） */}
        <div className="flex h-12 shrink-0 items-center gap-2 border-b bg-white px-3 md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="打开菜单">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] border-0 p-0">
              <SheetTitle className="sr-only">导航菜单</SheetTitle>
              <Sidebar
                sessions={sessions}
                activeSessionId={activeSessionId}
                onNewChat={handleNewChat}
                onSelectSession={handleSelectSession}
                onDeleteSession={handleDeleteSession}
              />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold">反诈 AI 警官</span>
          </div>
        </div>

        <ChatBox
          messages={activeSession?.messages ?? []}
          loading={loading}
          onSend={handleSend}
        />
      </main>
    </div>
  );
}
