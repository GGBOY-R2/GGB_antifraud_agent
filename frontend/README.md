# 反诈 AI 警官 · 前端（Next.js）

基于 Next.js App Router + Tailwind CSS + shadcn/ui 构建的反诈智能体前端。

## 快速开始

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:3000（需先启动后端：`python backend/main.py`，监听 8000 端口）。

## 环境变量（可选）

创建 `.env.local` 可自定义后端地址：

```
NEXT_PUBLIC_API_BASE=http://localhost:8000
```

## 目录结构

```
frontend/
├── app/
│   ├── globals.css        # Tailwind + shadcn 主题变量 + Markdown/动画样式
│   ├── layout.tsx         # 根布局与元信息
│   └── page.tsx           # 主页面：会话状态管理 + LocalStorage 持久化
├── components/
│   ├── ui/                # shadcn/ui 基础组件
│   │   ├── avatar.tsx  badge.tsx  button.tsx  card.tsx
│   │   ├── dialog.tsx  input.tsx  scroll-area.tsx
│   │   ├── sheet.tsx   skeleton.tsx  textarea.tsx
│   ├── sidebar.tsx        # 左侧边栏（新建研判 / 历史记录 / 看板入口）
│   ├── chat-box.tsx       # 主对话区（状态栏 / 空状态 / 消息列表 / 输入框）
│   ├── chat-message.tsx   # 消息气泡（Markdown 渲染）+ Loading 气泡
│   └── news-board.tsx     # 反诈预警看板弹窗（GET /api/news）
├── lib/
│   ├── api.ts             # 后端 API 封装（/api/chat、/api/news）
│   ├── storage.ts         # localStorage 会话持久化
│   ├── types.ts           # 类型定义
│   └── utils.ts           # cn() 工具
└── tailwind.config.ts / components.json / ...
```

## 功能特性

- 左右双栏布局，移动端侧边栏抽屉式收起
- 历史研判记录 LocalStorage 持久化，刷新不丢失
- 初始空状态含 4 个高发诈骗场景快捷卡片（点击自动发送）
- AI 回复 Markdown 优雅渲染（加粗 / 列表 / 引用卡片 / 表格）
- 研判中打字机 Loading 动画；顶部绿灯 Pulse 状态栏
- 后端断开时气泡友好提示网络异常
