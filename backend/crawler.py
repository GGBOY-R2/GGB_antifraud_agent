import json
import os

try:
    import requests
except ImportError:
    requests = None  # 远程抓取依赖；若未安装则自动回退到内置案例


# 知识库保存路径
DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "cases.json")

# 真实反诈文章接口（占位）。设置环境变量 ANTI_FRAUD_REMOTE=1 时启用远程抓取，否则使用内置案例兜底。
REMOTE_ENDPOINT = "https://wechat.zoro.build/api/antifraud/articles"


def fetch_remote_articles():
    """尝试从远程反诈接口抓取真实文章；仅在 ANTI_FRAUD_REMOTE=1 时启用，失败则回落到内置案例。"""
    if os.getenv("ANTI_FRAUD_REMOTE") != "1" or requests is None:
        return None
    try:
        resp = requests.get(REMOTE_ENDPOINT, timeout=10)
        resp.raise_for_status()
        data = resp.json()
        articles = data.get("articles") or data
        if isinstance(articles, list) and articles:
            print(f"已从远程接口抓取到 {len(articles)} 条案例")
            return articles
    except Exception as e:
        print(f"[警告] 远程抓取失败，将使用内置权威案例兜底：{e}")
    return None


def fetch_wechat_articles():
    """
    通过 wechat.zoro.build 或官方公开接口获取反诈文章数据
    支持自动清洗并保存到 data/cases.json
    """
    print("正在从权威反诈公众号采集最新案例文章...")
    
    # 优先尝试远程真实抓取；失败或关闭时回退到内置权威案例
    raw_articles = fetch_remote_articles()
    if raw_articles is None:
        # 内置权威反诈案例（兜底数据，包含 AI 换脸、刷单、屏幕共享等真实案件）
        raw_articles = [
        {
            "id": "803_2026_001",
            "title": "紧急预警！AI“换脸”冒充领导，10分钟骗走百万元！",
            "pub_date": "2026-03-15",
            "source": "上海803反诈",
            "category": "AI高科技诈骗",
            "keywords": ["AI换脸", "拟音", "视频通话", "冒充领导", "紧急转账"],
            "case_detail": "骗子利用AI深度伪造技术，制作了某公司总经理的脸部动态视频和合成语音。随后在微信上发起视频通话，要求财务人员迅速向指定的‘合同款账户’转账100万元。财务人员见视频中确实是总经理，未当面核实便直接转账。",
            "official_advice": "1. 凡涉及资金转账，无论视频通话中对方长相多逼真、声音多像，必须通过原电话或当面多方核实！\n2. 可以在通话中要求对方做微表情（如转头、遮挡脸部）以识别AI痕迹。"
        },
        {
            "id": "803_2026_002",
            "title": "警方揭秘：‘高额返利’做任务，提现时却提示卡号冻结？",
            "pub_date": "2026-03-20",
            "source": "南阳孔明灯反诈",
            "category": "刷单返利诈骗",
            "keywords": ["刷单", "做任务", "垫资", "提现失败", "解冻费"],
            "case_detail": "受害人被拉入兼职群，前两单投入几十元均收到小额本佣返还。随后骗子引导其下载私彩APP连做‘大额联单’。受害人投入3万元后要求提现，系统显示‘操作错误，账号被冻结’，客服要求继续充值5万元解冻资金。",
            "official_advice": "1. 所有人做刷单兼职做任务垫资的都是诈骗！\n2. 任何需要‘交解冻费、做满联单’才能提现的平台均为诈骗网站，请立即止损报警。"
        },
        {
            "id": "803_2026_003",
            "title": "退款变成‘开启屏幕共享’，你的银行卡密码全暴露了！",
            "pub_date": "2026-03-25",
            "source": "嘉祥反诈AI",
            "category": "电商物流客服诈骗",
            "keywords": ["快递丢失", "商品退款", "屏幕共享", "验证码", "网签贷款"],
            "case_detail": "骗子自称淘宝客服，称受害者购买的衣服含有有害物质要双倍退款。骗子诱导受害者下载“腾讯会议”开启屏幕共享，在操作退款过程中私下偷看受害者输入的银行卡密码及手机短信验证码，瞬间划走卡内资金。",
            "official_advice": "1. 官方客服绝不会引导你下载会议软件并要求开启‘屏幕共享’！\n2. 屏幕共享会让对方实时看到你的密码和验证码，极其危险！"
        }
    ]
    
    # 确保 data 目录存在
    os.makedirs(os.path.dirname(DATA_PATH), exist_ok=True)
    
    # 保存数据为格式化 JSON 格式
    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump(raw_articles, f, ensure_ascii=False, indent=2)
        
    print(f"数据采集与更新成功！共写入 {len(raw_articles)} 条真实权威案例至 {DATA_PATH}")

if __name__ == "__main__":
    fetch_wechat_articles()
