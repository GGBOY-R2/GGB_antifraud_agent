"""
反诈智能体后端服务（FastAPI）

- 自动加载根目录 .env 环境变量
- 启动时自动检查/初始化 Chroma 向量知识库
- 提供健康检查、AI 研判对话、反诈资讯三个 HTTP 接口
"""

import json
import os

# ---------------------------------------------------------------
# 1. 自动加载环境变量（必须在导入 rag 之前执行，
#    因为 rag.py 在模块导入时就会读取 LLM 相关环境变量）
# ---------------------------------------------------------------
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))          # backend 目录
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, ".."))       # 项目根目录
ENV_PATH = os.path.join(ROOT_DIR, ".env")

load_dotenv(ENV_PATH)   # 从项目根目录加载 .env
load_dotenv()           # 兜底：再尝试从当前工作目录加载

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ingest import ingest
from rag import analyze

# ---------------------------------------------------------------
# 2. 路径常量
# ---------------------------------------------------------------
DATA_DIR = os.path.join(ROOT_DIR, "data")
CASES_PATH = os.path.join(DATA_DIR, "cases.json")
CHROMA_DIR = os.path.join(DATA_DIR, "chroma")

# ---------------------------------------------------------------
# 3. FastAPI 应用与 CORS 跨域配置
# ---------------------------------------------------------------
app = FastAPI(
    title="反诈智能体后端服务",
    description="基于 RAG（Chroma 向量库 + 大模型）的反诈研判 API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],        # 允许所有来源（便于前端本地开发与 ngrok 联调）
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------
# 4. 请求体模型
# ---------------------------------------------------------------
class ChatRequest(BaseModel):
    message: str


# ---------------------------------------------------------------
# 5. 知识库自动初始化检查
# ---------------------------------------------------------------
def ensure_knowledge_base():
    """检查 data/chroma 向量库是否存在且非空，否则自动执行 ingest() 入库。"""
    need_ingest = False

    if not os.path.exists(CHROMA_DIR) or not os.listdir(CHROMA_DIR):
        need_ingest = True
    else:
        # 目录存在时进一步确认集合内是否有数据
        try:
            import chromadb
            client = chromadb.PersistentClient(path=CHROMA_DIR)
            collection = client.get_or_create_collection("antifraud_cases")
            if collection.count() == 0:
                need_ingest = True
        except Exception as e:
            print(f"[警告] 检查向量库失败，将重新入库：{e}")
            need_ingest = True

    if need_ingest:
        print("[初始化] 向量知识库不存在或为空，开始自动入库……")
        ingest()
        print("[初始化] 向量知识库构建完成。")
    else:
        print("[初始化] 向量知识库已就绪，跳过入库。")


@app.on_event("startup")
def on_startup():
    ensure_knowledge_base()


# ---------------------------------------------------------------
# 6. HTTP 接口
# ---------------------------------------------------------------
@app.get("/")
def health_check():
    """后端健康检查。"""
    return {"status": "ok", "message": "反诈智能体后端运行正常"}


@app.post("/api/chat")
def chat(req: ChatRequest):
    """接收用户描述的可疑经历，调用 RAG 研判并返回 AI 警官分析结果。"""
    message = (req.message or "").strip()
    if not message:
        return {"status": "error", "reply": "请输入您想咨询的可疑经历描述。"}

    try:
        reply, _hits = analyze(message)
        return {"status": "success", "reply": reply}
    except Exception as e:
        print(f"[错误] 研判分析失败：{e}")
        return {"status": "error", "reply": "AI 警官暂时无法完成研判，请稍后重试。"}


@app.get("/api/news")
def news():
    """读取 data/cases.json 案例数据，供前端反诈预警资讯看板使用。"""
    try:
        with open(CASES_PATH, "r", encoding="utf-8") as f:
            cases = json.load(f)
        return {"status": "success", "count": len(cases), "data": cases}
    except Exception as e:
        print(f"[错误] 读取案例数据失败：{e}")
        return {"status": "error", "count": 0, "data": []}


# ---------------------------------------------------------------
# 7. 服务启动入口
# ---------------------------------------------------------------
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
