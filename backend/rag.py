import os
import sys

import chromadb
import requests

BASE_DIR = os.path.dirname(__file__)
CHROMA_DIR = os.path.join(BASE_DIR, "..", "data", "chroma")
COLLECTION = "antifraud_cases"

# 大模型配置（OpenAI 兼容协议，可在 .env 或系统环境变量中设置）
LLM_BASE_URL = os.getenv("ANTI_FRAUD_LLM_BASE_URL", "https://api.openai.com/v1")
LLM_API_KEY = os.getenv("ANTI_FRAUD_LLM_API_KEY", "")
LLM_MODEL = os.getenv("ANTI_FRAUD_LLM_MODEL", "gpt-4o-mini")


def retrieve(query, n=3):
    """从向量库检索与 query 最相关的 n 条反诈案例。"""
    client = chromadb.PersistentClient(path=CHROMA_DIR)
    collection = client.get_or_create_collection(COLLECTION)
    res = collection.query(query_texts=[query], n_results=n)
    docs = res.get("documents", [[]])[0]
    metas = res.get("metadatas", [[]])[0]
    return list(zip(docs, metas))


def call_llm(prompt):
    """调用 OpenAI 兼容的对话接口；无 Key 或失败时返回 None（触发兜底）。"""
    if not LLM_API_KEY:
        return None
    try:
        resp = requests.post(
            f"{LLM_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {LLM_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": LLM_MODEL,
                "messages": [
                    {"role": "system", "content": "你是反诈研判助手，必须基于给定的权威案例库内容，"
                                                   "判断用户描述是否涉嫌诈骗，给出研判依据与防范建议，不要编造案例外的事实。"},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.3,
            },
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"[警告] 大模型调用失败，转为规则兜底：{e}")
        return None


def analyze(user_input):
    """对用户输入的疑似诈骗场景做 RAG 研判。"""
    hits = retrieve(user_input, n=3)
    docs = [d for d, _ in hits]
    context = "\n\n".join(
        f"参考案例{i+1}：\n{d}" for i, d in enumerate(docs)
    )
    prompt = (
        f"用户描述：\n{user_input}\n\n"
        f"以下为权威反诈案例库检索结果：\n{context}\n\n"
        f"请研判该描述是否涉嫌诈骗，并给出依据与防范建议。"
    )

    answer = call_llm(prompt)
    if not answer:
        # 规则兜底：无大模型 Key 时，直接输出检索到的权威防范建议
        parts = ["（未配置大模型 API Key，以下为知识库检索到的权威案例防范建议）\n"]
        for d, m in hits:
            advice = d.split("防范建议：")[-1] if "防范建议：" in d else ""
            parts.append(f"· {m.get('title', '')}：{advice}")
        answer = "\n".join(parts)

    return answer, hits


if __name__ == "__main__":
    q = sys.argv[1] if len(sys.argv) > 1 else "老板在微信视频里让我转100万到陌生账户"
    ans, _ = analyze(q)
    print("== 研判结果 ==")
    print(ans)
