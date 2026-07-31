"use client";

import { useCallback, useEffect, useState } from "react";
import { Megaphone, RefreshCw, ShieldAlert, WifiOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchNews } from "@/lib/api";
import type { NewsCase } from "@/lib/types";

/** 左侧边栏底部入口：最新反诈预警看板（Dialog 弹窗展示 /api/news 数据） */
export function NewsBoard() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cases, setCases] = useState<NewsCase[]>([]);

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNews();
      setCases(data);
    } catch {
      setError(
        "资讯获取失败：请确保后端服务已启动在 8000 端口（http://localhost:8000）。"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) void loadNews();
  }, [open, loadNews]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 border-amber-300/60 bg-amber-50 text-amber-900 hover:bg-amber-100 hover:text-amber-950"
        >
          <Megaphone className="h-4 w-4" />
          🛡️ 最新反诈预警看板
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            最新反诈预警看板
          </DialogTitle>
          <DialogDescription>
            以下为近期真实高发诈骗案例与官方防范建议，请注意甄别防范。
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[65vh] pr-3">
          {loading && (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2 rounded-lg border p-4">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <WifiOff className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button size="sm" variant="outline" onClick={() => loadNews()}>
                <RefreshCw className="h-4 w-4" /> 重新加载
              </Button>
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-4">
              {cases.map((item) => (
                <Card key={item.id} className="border-l-4 border-l-amber-500">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base leading-snug">
                        {item.title}
                      </CardTitle>
                      <Badge
                        variant="destructive"
                        className="shrink-0 whitespace-nowrap"
                      >
                        {item.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 p-4 pt-1">
                    <p className="text-sm leading-6 text-muted-foreground">
                      {item.case_detail}
                    </p>
                    <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2">
                      <p className="text-sm leading-6 text-emerald-900">
                        <span className="font-semibold">👮 官方提醒：</span>
                        {item.official_advice}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {cases.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  暂无预警资讯
                </p>
              )}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
