import json
import os
import re

import chromadb

BASE_DIR = os.path.dirname(__file__)
CASES_PATH = os.path.join(BASE_DIR, "..", "data", "cases.json")
CHROMA_DIR = os.path.join(BASE_DIR, "..", "data", "chroma")
COLLECTION = "antifraud_cases"


def load_cases():
    with open(CASES_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def clean_text(text):
    """压缩多余空白，去首尾空格。"""
    if not text:
        return ""
    return re.sub(r"\s+", " ", text).strip()


def build_documents(cases):
    """将每条案例清洗为一段语义完整、可被向量化的检索文本，并附带元数据。"""
    documents, ids, metadatas = [], [], []
    for case in cases:
        cid = case.get("id", "")
        title = clean_text(case.get("title", ""))
        detail = clean_text(case.get("case_detail", ""))
        advice = clean_text(case.get("official_advice", ""))
        keywords = "、".join(case.get("keywords", []))

        doc = (
            f"【{title}】\n"
            f"类型：{case.get('category', '')}\n"
            f"关键词：{keywords}\n"
            f"案件经过：{detail}\n"
            f"防范建议：{advice}"
        )
        documents.append(doc)
        ids.append(cid)
        metadatas.append({
            "title": title,
            "category": case.get("category", ""),
            "source": case.get("source", ""),
            "pub_date": case.get("pub_date", ""),
            "keywords": keywords,
        })
    return documents, ids, metadatas


def ingest():
    cases = load_cases()
    documents, ids, metadatas = build_documents(cases)

    client = chromadb.PersistentClient(path=CHROMA_DIR)
    collection = client.get_or_create_collection(COLLECTION)

    # 幂等：先删旧 id 再插入，重复运行不会重复累加
    existing = collection.get(ids=ids)
    if existing and existing.get("ids"):
        collection.delete(ids=existing["ids"])

    collection.add(documents=documents, ids=ids, metadatas=metadatas)
    print(f"知识库入库完成：共 {len(ids)} 条案例已写入 {CHROMA_DIR}")
    return collection


if __name__ == "__main__":
    ingest()
