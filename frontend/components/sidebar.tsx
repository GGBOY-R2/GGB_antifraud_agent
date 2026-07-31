"use client";

import { MessageSquare, Plus, Shield, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NewsBoard } from "@/components/news-board";
import { cn } from "@/lib/utils";
import type { ChatSession } from "@/lib/types";

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
}

/** 左侧边栏：Logo + 新建研判 + 历史记录 + 预警看板入口 */
export function Sidebar({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
}: SidebarProps) {
  return (
    <div className="flex h-full w-full flex-col bg-slate-950 text-slate-100">
      {/* 顶部 Header */}
      <div className="space-y-4 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-900/40">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">反诈 AI 警官</h1>
            <p className="text-xs text-slate-400">Anti-Fraud Agent</p>
          </div>
        </div>

        <Button
          onClick={onNewChat}
          className="w-full gap-2 bg-blue-600 text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          新建研判
        </Button>
      </div>

      {/* 中部：历史研判记录 */}
      <div className="min-h-0 flex-1 px-2">
        <p className="px-2 pb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
          历史研判记录
        </p>
        <ScrollArea className="h-[calc(100%-1.75rem)]">
          <div className="space-y-1 px-1 pb-2">
            {sessions.length === 0 && (
              <p className="px-2 py-6 text-center text-xs text-slate-500">
                暂无历史记录
                <br />
                开始你的第一次研判吧
              </p>
            )}
            {sessions.map((s) => (
              <div
                key={s.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectSession(s.id)}
                onKeyDown={(e) => e.key === "Enter" && onSelectSession(s.id)}
                className={cn(
                  "group flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                  s.id === activeSessionId
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                )}
              >
                <MessageSquare className="h-4 w-4 shrink-0 text-slate-500" />
                <span className="min-w-0 flex-1 truncate">{s.title}</span>
                <button
                  aria-label="删除该记录"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(s.id);
                  }}
                  className="hidden shrink-0 rounded p-1 text-slate-500 hover:bg-slate-700 hover:text-red-400 group-hover:block"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* 下部：反诈预警资讯看板入口 */}
      <div className="border-t border-slate-800 p-4">
        <NewsBoard />
        <p className="mt-3 text-center text-[11px] leading-5 text-slate-500">
          全民反诈 · 守护每一份财产安全
        </p>
      </div>
    </div>
  );
}
