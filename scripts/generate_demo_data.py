# -*- coding: utf-8 -*-
"""Generate a purely synthetic, privacy-safe showcase dataset for Group Almanac.

Usage:
    python scripts/generate_demo_data.py

All names, metrics, dates, copyable snippets, and sample archives in this
generated dataset are 100% synthetic demonstrations intended for public preview
of the Group Almanac frontend template.
"""
from __future__ import annotations

import datetime as dt
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_JSON = ROOT / "site" / "data" / "kb-data.json"


def build_daily_series() -> list[dict]:
    """Generate a smooth 50-day synthetic community pulse series."""
    start = dt.date(2026, 10, 10)
    milestones = {
        "2026-10-10": "示例第 1 日 · 社群初始化与首批工作流规范落地（Synthetic Demo）",
        "2026-10-16": "周度工程讨论高峰：多模型协同编码与缓存命中优化对照实验",
        "2026-10-24": "端侧推理基准测试与本地量化部署脚本汇编归档",
        "2026-10-31": "十月专题复盘：AI Agent 长上下文压缩与跨工具交接手册发布",
        "2026-11-09": "活跃破百示例峰值 · 自动化工作流与 Prompt 评测专场",
        "2026-11-16": "开源工具夜话：静态知识库解析与多源脱敏检索管线讨论",
        "2026-11-22": "科研智能体与 AI4Science 工作流专场综述",
        "2026-11-26": "50 日最高峰（1,280 条示例消息）：模板 V2 策展架构定版与安全清单公布",
        "2026-11-28": "开源演示版本发布：支持 ⌘K 跨库检索与合成演示数据一键验证",
    }
    peak_dates = {"2026-10-10", "2026-11-09", "2026-11-16", "2026-11-26", "2026-11-28"}

    series: list[dict] = []
    for i in range(50):
        cur = start + dt.timedelta(days=i)
        d_str = cur.isoformat()
        # Deterministic organic wave + weekday/milestone boosts
        base = 210 + 150 * math.sin(i * 0.37) + 95 * math.cos(i * 0.19) + i * 6.5
        if d_str in milestones:
            base += 260
        if d_str == "2026-11-09":
            base = 890
        elif d_str == "2026-11-26":
            base = 1280
        elif d_str == "2026-11-28":
            base = 760
        member_msgs = max(45, int(round(base)))
        total_records = int(round(member_msgs * 1.04 + 12))
        active_accounts = min(98, max(12, int(round(member_msgs / 13.5)) + (i % 5)))
        series.append({
            "date": d_str,
            "member_messages": member_msgs,
            "total_records": total_records,
            "active_accounts": active_accounts,
            "milestone": milestones.get(d_str, ""),
            "is_peak": d_str in peak_dates,
        })
    return series


def build_dataset() -> dict:
    daily_series = build_daily_series()
    main_member_msgs = sum(d["member_messages"] for d in daily_series)
    main_records = sum(d["total_records"] for d in daily_series)
    ext_records = 12840
    total_records_all = main_records + ext_records

    entries = [
        # --- MAIN GROUP SYNTHETIC ENTRIES (MN·01 - MN·10) ---
        {
            "id": "demo-sf-01",
            "code": "MN·01",
            "group": "main",
            "category": "safety",
            "featured": True,
            "priority": 100,
            "title": "警惕第三方「代装 CLI + 强制付费插件」套路与未知可执行文件风险",
            "summary": "官方命令行工具与 IDE 扩展均可通过官方源免费安装；遇到要求安装来路不明插件、三倍倍率套壳中转或未经审计的 EXE/脚本时务必在沙箱环境排查。",
            "details": [
                "核对官方渠道：所有主流 AI Coding CLI（如官方包管理器、微软商店或 GitHub Release）均免费提供基础安装包，无需购买第三方「激活包」。",
                "隔离审计原则：收到他人打包的插件、压缩包或脚本时，勿在存有个人凭证或SSH密钥的主力机直接运行，先检查源码与依赖清单。",
                "支付风控保护：绑卡订阅海外开发者服务后，检查自动续费与一键免密支付开关，防止误触高额按量充值。"
            ],
            "caveat": "切勿将个人 API Key、Cookie 或本地浏览器配置目录打包分享给第三方调试工具。",
            "status": "避坑置顶",
            "status_type": "danger",
            "active": True,
            "deadline": "",
            "tags": ["安全红线", "环境排查", "防盗号"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "OSS 安全审计清单示例", "url": "https://github.com/WenNinghan/group-almanac"}
            ],
            "source": "demo-main#0102",
            "date": "2026-11-26"
        },
        {
            "id": "demo-pk-01",
            "code": "MN·02",
            "group": "main",
            "category": "perks",
            "featured": True,
            "priority": 98,
            "title": "开源社区云算力与联网检索体验额度（演示模板条目）",
            "summary": "展示「限时活动 / 快捷复制口令」卡片样式：支持倒计时状态印章、点击一键复制口令（本条目口令为纯演示占位符）与跳转官方控制台。",
            "details": [
                "实时联网检索 API：适合为自研 Agent 接入可溯源的外部网页引用，大幅降低离线模型幻觉。",
                "高校与开源开发者额度：多数云厂商面向在校学生或公开 GitHub 项目提供基础 Token 体验包，申请前先查阅官方资质说明。",
                "演示提示：实际使用时请替换为你们社群核验后的真实有效入口与截止日期。"
            ],
            "caveat": "演示条目中的邀请码仅为前端交互占位示例，并非真实可兑换码。",
            "status": "示例置顶",
            "status_type": "warning",
            "active": True,
            "deadline": "2026-12-31",
            "tags": ["算力额度", "搜索API", "演示条目"],
            "copy_label": "复制演示口令",
            "copy_value": "DEMO-ALMANAC-2026",
            "links": [
                {"label": "Cloudflare Workers 文档", "url": "https://developers.cloudflare.com/workers-ai/"}
            ],
            "source": "demo-main#0215",
            "date": "2026-11-25"
        },
        {
            "id": "demo-cm-01",
            "code": "MN·03",
            "group": "main",
            "category": "builders",
            "featured": True,
            "priority": 97,
            "title": "Group Almanac：零构建纯静态社群知识库与 ⌘K 资源馆",
            "summary": "本项目为开源演示前端模板：基于标准 JSON 数据驱动，支持昼夜双主题、SVG 50 日活跃曲线、四视图切换、本地收藏持久化及一键微信群纯文本转发。",
            "details": [
                "零构建极速部署：仅需 index.html、styles.css、app.js 与 data/kb-data.json，可直接托管到 GitHub Pages、EdgeOne Pages 或 Cloudflare Pages。",
                "隐私优先设计：源码仓库完全剥离真实群聊与成员信息，通过本地只读脚本脱敏构建后，仅交付匿名静态站点。",
                "配套数据校验器：内置 validate_dataset.py，上传前自动拦截遗漏的隐私标记、个人邮箱或追踪参数。"
            ],
            "caveat": "切勿通过浏览器直接双击本地 index.html 打开（file:// 协议会触发 CORS 拦截 fetch），请使用本地 HTTP 服务启动。",
            "status": "开源模板",
            "status_type": "success",
            "active": True,
            "deadline": "",
            "tags": ["开源", "知识库", "GitHub Pages"],
            "copy_label": "复制本地预览命令",
            "copy_value": "python -m http.server 8800 -d site",
            "links": [
                {"label": "Group Almanac 仓库", "url": "https://github.com/WenNinghan/group-almanac"},
                {"label": "local-chat-insights", "url": "https://github.com/WenNinghan/local-chat-insights"}
            ],
            "source": "demo-main#0301",
            "date": "2026-11-28"
        },
        {
            "id": "demo-qa-01",
            "code": "MN·04",
            "group": "main",
            "category": "qa",
            "featured": False,
            "priority": 92,
            "title": "终端 CLI 代理超时与 Reconnecting 重连排障对照清单",
            "summary": "当 CLI 代理工具提示连接超时或地区限制时，按「开启 TUN 规则分流 → 显式写入 ~/.codex/.env 环境变量 → 验证端口冲突」三步定位。",
            "details": [
                "常见根因：部分后台 language_server 子进程不会自动继承桌面端系统代理设置，导致网页可访问但 CLI 重连失败。",
                "推荐方案：在代理客户端开启 TUN 模式并保留规则分流（勿开全局模式），同时在用户环境变量显式声明 HTTP_PROXY 与 HTTPS_PROXY。",
                "安全软件冲突：若出现短暂断流或终端黑框闪退，检查安全软件是否误拦截本地回环代理端口。"
            ],
            "caveat": "使用示例代理端口前请核对本地客户端真实监听端口号。",
            "status": "排障问答",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["代理配置", "排障", "CLI"],
            "copy_label": "复制环境变量配置示例",
            "copy_value": "HTTP_PROXY=\"http://127.0.0.1:7890\"\nHTTPS_PROXY=\"http://127.0.0.1:7890\"",
            "links": [],
            "source": "demo-main#0418",
            "date": "2026-11-18"
        },
        {
            "id": "demo-tl-01",
            "code": "MN·05",
            "group": "main",
            "category": "tools",
            "featured": False,
            "priority": 90,
            "title": "「强模型定架构 + 轻量高命中模型写代码」性价比路由工作流",
            "summary": "日常工程中不必全程顶配旗舰模型跑循环试错：先由强推理模型输出任务拆解与验收契约，再切换至高缓存命中的轻量编码模型并行交付。",
            "details": [
                "两阶段拆分：复杂重构、并发设计与算法校验交给强推理模型制定方案；CRUD、前端组件与单元测试交给快速低价模型。",
                "Prompt 缓存复用：保持项目前缀文档与 AGENTS.md 稳定，可将多轮调试上下文缓存命中率推高至 90% 以上。",
                "单任务隔离：每完成一个里程碑及时做总结并新开会话，防止长上下文降智或重复返工。"
            ],
            "caveat": "多文件跨模块重构后务必运行自动化测试，不要只凭模型口头“已修复”结论收尾。",
            "status": "工程推荐",
            "status_type": "success",
            "active": True,
            "deadline": "",
            "tags": ["Agent", "路由策略", "提示缓存"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "OpenAI 模型使用指南", "url": "https://developers.openai.com/api/docs/guides/latest-model"}
            ],
            "source": "demo-main#0511",
            "date": "2026-11-24"
        },
        {
            "id": "demo-qa-02",
            "code": "MN·06",
            "group": "main",
            "category": "qa",
            "featured": False,
            "priority": 86,
            "title": "如何通过系统指令强制 AI「说人话」，适配零基础新手快速上手？",
            "summary": "面对陌生命令行报错或复杂框架文档时，在客户端全局个性化设置写入分步拆解约束，可显著降低新手理解门槛。",
            "details": [
                "适用场景：配置环境、理解 Git 工作流或排查未知报错堆栈时开启，工程深度评审时关闭。",
                "核心要求：显式约束模型不得跳过前置依赖，必须给出可逐条验证的结果判断标准。"
            ],
            "caveat": "严谨代码审计或数学推导阶段记得切回标准技术模式，避免过度简化关键细节。",
            "status": "新手必备",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["新手入门", "System Prompt", "提问技巧"],
            "copy_label": "复制新手友好提示词模板",
            "copy_value": "请把我当成完全不熟悉命令行的新手来解释。禁止堆砌黑话或跳过前置安装步骤，请按 1、2、3 步给出可直接复制执行的命令与预期输出。",
            "links": [
                {"label": "Missing Semester 课程", "url": "https://missing.csail.mit.edu/"}
            ],
            "source": "demo-main#0609",
            "date": "2026-11-21"
        },
        {
            "id": "demo-ev-01",
            "code": "MN·07",
            "group": "main",
            "category": "events",
            "featured": False,
            "priority": 85,
            "title": "社区月度黑客松与技术共学沙龙规划范本",
            "summary": "展示活动与机会类条目排期格式：涵盖主题选题（Agent 协同、本地知识库、科研自动化）、现场 Lightning Talk 与开源仓库收口机制。",
            "details": [
                "15 分钟闪电分享：鼓励用真实运行 Demo 替代纯概念 PPT，现场演示源码结构与踩坑记录。",
                "会后沉淀：将现场提问与资源直链整理为知识库 PR，方便缺席同学检索复盘。"
            ],
            "caveat": "活动排期以演示站模板配置为准，实际开展时可结合校历与考试周灵活微调。",
            "status": "活动示例",
            "status_type": "info",
            "active": True,
            "deadline": "2026-12-20",
            "tags": ["黑客松", "技术沙龙", "共创"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "开发者路线图 roadmap.sh", "url": "https://roadmap.sh"}
            ],
            "source": "demo-main#0704",
            "date": "2026-11-27"
        },
        {
            "id": "demo-ch-01",
            "code": "MN·08",
            "group": "main",
            "category": "chronicle",
            "featured": False,
            "priority": 88,
            "title": "第 3 期编年史周报 · 知识库策展架构定型与开源发布准备",
            "summary": "汇总示例社群第 4–7 周演进脉络：从零散群聊链接收集，到引入双层 SVG 活跃观测台与四视图检索，最终拆分出公开演示模板仓库。",
            "details": [
                "信息密度痛点治理：将长串流水账拆分为单主题原子卡片，避免同一条目混杂多种无关场景。",
                "开源与隐私解耦：确立「合成演示进公开仓库、真实统计仅留私有/受限访问」的双轨发布规范。"
            ],
            "caveat": "",
            "status": "周报归档",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["编年史", "社区治理", "里程碑"],
            "copy_label": "",
            "copy_value": "",
            "links": [],
            "source": "demo-main#0801",
            "date": "2026-11-28"
        },
        {
            "id": "demo-ch-02",
            "code": "MN·09",
            "group": "main",
            "category": "chronicle",
            "featured": False,
            "priority": 80,
            "title": "第 1–2 期编年史 · 建群初期工具横评与基础镜像配置",
            "summary": "记录示范社群建立前两周的核心共学动作：完成 Git 基础课表对齐、统一校外镜像加速策略，并建立每周问答速查机制。",
            "details": [
                "环境标准化：统一 Python 虚拟环境与包管理镜像配置，显著减少新生在依赖安装阶段的时间损耗。",
                "首轮工具横评：对比单轮网页对话与本地终端 Agent 在大型代码库中的上下文召回差异。"
            ],
            "caveat": "",
            "status": "早期纪要",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["编年史", "新生引导", "基础基建"],
            "copy_label": "",
            "copy_value": "",
            "links": [],
            "source": "demo-main#0190",
            "date": "2026-10-25"
        },
        {
            "id": "demo-pk-02",
            "code": "MN·10",
            "group": "main",
            "category": "perks",
            "featured": False,
            "priority": 62,
            "title": "历史限时免费算力活动示例（已过期归档状态展示）",
            "summary": "用于演示「仅看有效 / 含历史归档」筛选开关的效果：过期的福利与旧版接口说明自动切换为灰印章，默认不干扰首页精选视野。",
            "details": [
                "状态流转示范：将 JSON 条目的 active 设为 false 并配合 status_type: \"muted\"，即可实现自动降权归档但保留历史可追溯性。"
            ],
            "caveat": "该演示限时活动已结束，请在筛选栏切换「含历史归档」查看。",
            "status": "历史归档",
            "status_type": "muted",
            "active": False,
            "deadline": "2026-11-10",
            "tags": ["历史归档", "状态展示", "Demo"],
            "copy_label": "",
            "copy_value": "",
            "links": [],
            "source": "demo-main#0202",
            "date": "2026-11-10"
        },

        # --- EXTERNAL ANONYMIZED SYNTHETIC ENTRIES (EX·01 - EX·08) ---
        {
            "id": "demo-ex-01",
            "code": "EX·01",
            "group": "external",
            "category": "deep",
            "featured": False,
            "priority": 94,
            "title": "跨模型「规划 + 异构执行审计」双轨工作流工程实践",
            "summary": "高价值工程复盘总结：避免让同一个模型既当作者又当唯一审稿人；通过独立模型交叉审查 Git Diff 与测试输出，显著降低隐式需求偏离与幻觉遗漏。",
            "details": [
                "职责隔离：模型 A 根据需求撰写分步契约，执行环境修改代码后，由独立上下文的验证阶段核对单元测试与边界输入。",
                "可验证断言优先：使用 CLI 脚本、浏览器端自动化检查或确定性 Schema 校验替代主观肉眼评估。",
                "历史线索回溯：利用本地日志搜索工具检索既往命令行会话参数，复现复杂问题配置。"
            ],
            "caveat": "交叉验证的收益取决于测试覆盖度；无实质断言的空跑通过同样会掩盖缺陷。",
            "status": "工程深读",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["交叉验证", "工作流", "代码审查"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "Anthropic Agent 工程指南", "url": "https://www.anthropic.com/engineering"}
            ],
            "source": "demo-ext#101",
            "date": "2026-11-28"
        },
        {
            "id": "demo-ex-02",
            "code": "EX·02",
            "group": "external",
            "category": "deep",
            "featured": False,
            "priority": 91,
            "title": "Agentic RL 与长程任务上下文压缩（Memory-aware 训练综述）",
            "summary": "探讨长周期多轮智能体强化学习中的两大瓶颈：历史轨迹截断带来的奖励归因困难，以及如何在状态摘要后维持工具调用的一致性。",
            "details": [
                "上下文预算约束：在数十轮交互场景中，简单丢弃早期轨迹会导致策略震荡，结构化状态摘要与可检索外部记忆成为关键。",
                "Verifiable Rewards：相比纯偏好模型打分，可编译单元测试、形式化证明核验与环境状态断言在长程任务中收敛更稳。"
            ],
            "caveat": "学术实验中的最优超参数与真实多租户生产环境延迟预算往往存在明显差距。",
            "status": "论文精读",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["RL", "Agent记忆", "论文综述"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "Attention Is All You Need", "url": "https://arxiv.org/abs/1706.03762"}
            ],
            "source": "demo-ext#112",
            "date": "2026-11-27"
        },
        {
            "id": "demo-ex-03",
            "code": "EX·03",
            "group": "external",
            "category": "tools",
            "featured": False,
            "priority": 89,
            "title": "MCP（Model Context Protocol）标准化工具接入与权限隔离边界",
            "summary": "随着主流编辑器与桌面助手全面拥抱 MCP，本地文件系统、数据库只读查询与浏览器自动化可复用统一协议插件，不再为每个客户端重复造轮子。",
            "details": [
                "最小权限原则：给生产或个人数据目录挂载 MCP Server 时优先采用只读快照模式，避免 Agent 误执行破坏性写操作。",
                "工具描述精简：过多冗余工具定义会挤压可用上下文窗口并降低工具选择准确率，按项目按需启用最有帮助。"
            ],
            "caveat": "引入第三方社区开源 MCP Server 前，务必核对其网络出站与环境变量读取范围。",
            "status": "工具开源",
            "status_type": "success",
            "active": True,
            "deadline": "",
            "tags": ["MCP", "协议标准", "安全边界"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "Model Context Protocol 官网", "url": "https://modelcontextprotocol.io/"}
            ],
            "source": "demo-ext#119",
            "date": "2026-11-26"
        },
        {
            "id": "demo-ex-04",
            "code": "EX·04",
            "group": "external",
            "category": "safety",
            "featured": False,
            "priority": 93,
            "title": "API 中转站隐性注入与上下文缓存截断识别方法",
            "summary": "针对部分廉价非官方中转站偷偷篡改 System Prompt 或强制截断长上下文的问题，整理一套低成本基线探测手段。",
            "details": [
                "Prompt 缓存观测：关注 API 响应 usage 中的 cached_tokens 占比，若稳定长前缀每次均从零计费，说明缓存未生效或被篡改前缀。",
                "稳定性优先：核心科研评测基准与长代码库任务应直连官方端点或明确零改写的合规网关。"
            ],
            "caveat": "使用非官方接口切勿上传涉密项目代码、未公开实验数据或个人隐私语料。",
            "status": "风险预警",
            "status_type": "danger",
            "active": True,
            "deadline": "",
            "tags": ["API中转", "缓存探测", "合规"],
            "copy_label": "",
            "copy_value": "",
            "links": [],
            "source": "demo-ext#128",
            "date": "2026-11-25"
        },
        {
            "id": "demo-ex-05",
            "code": "EX·05",
            "group": "external",
            "category": "builders",
            "featured": False,
            "priority": 87,
            "title": "基于 SQLite/WAL 只读快照与一致性对账的可审计数据管线设计",
            "summary": "解析如何在不访问运行中进程的前提下，通过对加密或明文数据库及其 WAL 日志做一致性哈希备份，完成可核验的消息计数与分桶统计。",
            "details": [
                "WAL 日志边界：单独拷贝主库文件而忽略 `-wal` 日志会导致近期数小时新记录缺失。",
                "四维对账机制：生成统计报告后自动校验总行数、按日聚合总数、分时段总数与发信人分组总数四路一致，杜绝静默漏行。"
            ],
            "caveat": "分析本地数据时须先获得合法明文快照或本人已授权密钥缓存，切勿绕过权限控制。",
            "status": "架构实践",
            "status_type": "success",
            "active": True,
            "deadline": "",
            "tags": ["SQLite", "数据对账", "本地工具"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "SQLite WAL 官方文档", "url": "https://www.sqlite.org/wal.html"}
            ],
            "source": "demo-ext#134",
            "date": "2026-11-23"
        },
        {
            "id": "demo-ex-06",
            "code": "EX·06",
            "group": "external",
            "category": "deep",
            "featured": False,
            "priority": 84,
            "title": "端侧量化部署：区分「系统内存」与「独立显存」吞吐瓶颈",
            "summary": "本地运行 20B–70B 级开源权重前，先评估模型体积与 KV Cache 在 32GB/128GB 统一内存或消费级独显上的实际带宽约束。",
            "details": [
                "带宽决定生成速度：大参数 MoE 在高统一内存机器上虽能装下，但激活比例与内存带宽直接决定每秒输出 Token 数。",
                "工程避坑：区分系统 RAM 与 GPU VRAM 上限，避免大型多模态推理因交换分区抖动造成整机卡顿。"
            ],
            "caveat": "端侧量化至 4-bit 以下时应重点核验长上下文代码与数学推理降幅。",
            "status": "端侧部署",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["本地部署", "端侧量化", "硬件配置"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "Hugging Face 模型库", "url": "https://huggingface.co/"}
            ],
            "source": "demo-ext#141",
            "date": "2026-11-22"
        },
        {
            "id": "demo-ex-07",
            "code": "EX·07",
            "group": "external",
            "category": "qa",
            "featured": False,
            "priority": 82,
            "title": "单文件 HTML + 原生 SVG 实现丝滑双层数据观测图而不引入重型图表库",
            "summary": "无需加载数百 KB 的第三方打包框架，使用不到 120 行原生 SVG `<path>` + `<rect>` + 鼠标热区即可做出支持键盘焦点与 60fps 准星跟随的混合图。",
            "details": [
                "混合双层设计：底层半透明柱状图表达绝对频次分布，上层平滑三次贝塞尔曲线 + 面积渐变传达趋势动量。",
                "性能细节：交互热区列仅更新 `<line>` 与 `<circle>` 属性而非重建整棵 SVG DOM，保证桌面与移动端高帧率响应。"
            ],
            "caveat": "注意声明清晰的 `viewBox` 比例并在窄屏容器保留响应式 Axis 排布。",
            "status": "前端技巧",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["SVG可视化", "零依赖", "前端审美"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "MDN SVG 路径参考", "url": "https://developer.mozilla.org/zh-CN/docs/Web/SVG/Tutorial/Paths"}
            ],
            "source": "demo-ext#149",
            "date": "2026-11-20"
        },
        {
            "id": "demo-ex-08",
            "code": "EX·08",
            "group": "external",
            "category": "events",
            "featured": False,
            "priority": 79,
            "title": "AI4Science 跨学科基准与科学智能体评测生态跟踪",
            "summary": "梳理近期科学发现、分子逆合成、反应动力学建模与自动化实验室仿真 benchmark 趋势，供交叉学科同学选题参考。",
            "details": [
                "从对话转向验证：越来越多人关注 AI 给出的假设能否通过物理学守恒约束或计算机辅助证明形式化校验。",
                "数据泄漏防范：评测科学推理基准时须核查训练集时间截止线与基准题目重合度。"
            ],
            "caveat": "",
            "status": "前沿趋势",
            "status_type": "info",
            "active": True,
            "deadline": "",
            "tags": ["AI4Science", "科学智能", "Benchmark"],
            "copy_label": "",
            "copy_value": "",
            "links": [
                {"label": "PyTorch 开源生态", "url": "https://pytorch.org/"}
            ],
            "source": "demo-ext#156",
            "date": "2026-11-19"
        },
    ]

    resources = [
        {"id": "res-001", "type": "github", "title": "WenNinghan/group-almanac：顶奢杂志风纯静态社群知识库模板", "url": "https://github.com/WenNinghan/group-almanac", "host": "github.com", "group": "main", "date": "2026-11-28", "source": "demo-main#0301"},
        {"id": "res-002", "type": "github", "title": "WenNinghan/local-chat-insights：本地只读数据库统计与可回查分析套件", "url": "https://github.com/WenNinghan/local-chat-insights", "host": "github.com", "group": "main", "date": "2026-11-16", "source": "demo-main#0301"},
        {"id": "res-003", "type": "github", "title": "modelcontextprotocol/servers：官方 MCP Server 参考实现集合", "url": "https://github.com/modelcontextprotocol/servers", "host": "github.com", "group": "external", "date": "2026-11-26", "source": "demo-ext#119"},
        {"id": "res-004", "type": "github", "title": "kamranahmedse/developer-roadmap：现代软件与 AI 工程学习路线图", "url": "https://github.com/kamranahmedse/developer-roadmap", "host": "github.com", "group": "main", "date": "2026-11-22", "source": "demo-main#0704"},
        {"id": "res-005", "type": "github", "title": "pytorch/pytorch：深度学习张量计算与动态图开源核心框架", "url": "https://github.com/pytorch/pytorch", "host": "github.com", "group": "external", "date": "2026-11-21", "source": "demo-ext#156"},
        {"id": "res-006", "type": "github", "title": "vllm-project/vllm：高吞吐 PagedAttention 大模型推理引擎", "url": "https://github.com/vllm-project/vllm", "host": "github.com", "group": "external", "date": "2026-11-20", "source": "demo-ext#141"},
        {"id": "res-007", "type": "paper", "title": "Attention Is All You Need（Transformer 奠基论文，arXiv:1706.03762）", "url": "https://arxiv.org/abs/1706.03762", "host": "arxiv.org", "group": "external", "date": "2026-11-27", "source": "demo-ext#112"},
        {"id": "res-008", "type": "paper", "title": "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", "url": "https://arxiv.org/abs/2005.11401", "host": "arxiv.org", "group": "main", "date": "2026-11-24", "source": "demo-main#0511"},
        {"id": "res-009", "type": "paper", "title": "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", "url": "https://arxiv.org/abs/2201.11903", "host": "arxiv.org", "group": "external", "date": "2026-11-21", "source": "demo-ext#112"},
        {"id": "res-010", "type": "paper", "title": "LoRA: Low-Rank Adaptation of Large Language Models", "url": "https://arxiv.org/abs/2106.09685", "host": "arxiv.org", "group": "external", "date": "2026-11-18", "source": "demo-ext#141"},
        {"id": "res-011", "type": "tool", "title": "Model Context Protocol (MCP) 官方规范与接入指南", "url": "https://modelcontextprotocol.io/", "host": "modelcontextprotocol.io", "group": "external", "date": "2026-11-26", "source": "demo-ext#119"},
        {"id": "res-012", "type": "tool", "title": "OpenAI API Prompt Engineering 与最新模型实践文档", "url": "https://developers.openai.com/api/docs/guides/latest-model", "host": "developers.openai.com", "group": "main", "date": "2026-11-24", "source": "demo-main#0511"},
        {"id": "res-013", "type": "tool", "title": "Cloudflare Workers AI 无服务器边缘推理开发文档", "url": "https://developers.cloudflare.com/workers-ai/", "host": "developers.cloudflare.com", "group": "main", "date": "2026-11-25", "source": "demo-main#0215"},
        {"id": "res-014", "type": "tool", "title": "Google Gemini API 官方开发参考文档", "url": "https://ai.google.dev/gemini-api/docs", "host": "ai.google.dev", "group": "main", "date": "2026-11-22", "source": "demo-main#0418"},
        {"id": "res-015", "type": "tool", "title": "MIT Missing Semester 计算机教育中缺失的一课（命令行/Git）", "url": "https://missing.csail.mit.edu/", "host": "missing.csail.mit.edu", "group": "main", "date": "2026-11-21", "source": "demo-main#0609"},
        {"id": "res-016", "type": "article", "title": "Building Effective Agents：Anthropic 智能体架构与简洁原则长文", "url": "https://www.anthropic.com/research/building-effective-agents", "host": "anthropic.com", "group": "external", "date": "2026-11-28", "source": "demo-ext#101"},
        {"id": "res-017", "type": "article", "title": "SQLite Write-Ahead Logging（WAL）一致性与文件格式解析", "url": "https://www.sqlite.org/wal.html", "host": "sqlite.org", "group": "external", "date": "2026-11-23", "source": "demo-ext#134"},
        {"id": "res-018", "type": "article", "title": "MDN SVG Path 与矢量波形绘制完全指南", "url": "https://developer.mozilla.org/zh-CN/docs/Web/SVG/Tutorial/Paths", "host": "developer.mozilla.org", "group": "main", "date": "2026-11-20", "source": "demo-ext#149"},
        {"id": "res-019", "type": "article", "title": "GitHub Pages 静态站点零成本自动化部署工作流官方说明", "url": "https://docs.github.com/pages", "host": "docs.github.com", "group": "main", "date": "2026-11-19", "source": "demo-main#0301"},
        {"id": "res-020", "type": "model", "title": "Hugging Face Open Model Hub：开源权重与评测榜单聚合入口", "url": "https://huggingface.co/models", "host": "huggingface.co", "group": "external", "date": "2026-11-22", "source": "demo-ext#141"},
        {"id": "res-021", "type": "model", "title": "LMSYS Chatbot Arena / 开源大模型盲测基准追踪入口", "url": "https://lmarena.ai/", "host": "lmarena.ai", "group": "external", "date": "2026-11-18", "source": "demo-ext#112"},
        {"id": "res-022", "type": "file", "title": "[示例文件] AI_Onboarding_Checklist_Demo.pdf（群文件展示示例）", "url": "", "host": "群文件示例", "group": "main", "date": "2026-11-25", "source": "demo-main#0610"},
        {"id": "res-023", "type": "file", "title": "[示例文件] Local_Inference_Memory_Calc.xlsx（端侧显存估算表示例）", "url": "", "host": "群文件示例", "group": "external", "date": "2026-11-22", "source": "demo-ext#142"},
        {"id": "res-024", "type": "file", "title": "[示例文件] Prompt_Eval_Rubric_Template.md（评测打分表模板）", "url": "", "host": "群文件示例", "group": "main", "date": "2026-11-17", "source": "demo-main#0512"},
    ]

    dataset = {
        "meta": {
            "title": "群智图鉴 · Group Almanac",
            "subtitle": "AI 社群知识蒸馏与 50 日活跃脉搏观测台（开源演示站）",
            "edition": "DEMO · OPEN-SOURCE TEMPLATE · 2026",
            "edition_sub": "MUSEUM-GRADE EDITORIAL OBSERVATORY",
            "hero_watermark": "ALMANAC · OSS",
            "hero_kicker": "OPEN-SOURCE TEMPLATE · SYNTHETIC SHOWCASE · ZERO BUILD",
            "hero_headline": "把社群高频讨论中的每一次真知，\n策展为可检索的群智档案馆。",
            "description": f"开源静态知识库展示模板（内置纯合成演示数据）：支持多来源脱敏汇总、双层 SVG 50 日活跃曲线、⌘K 跨库瞬时检索与一键微信群转发格式。当前演示库包含 {len(entries)} 份精选档案与 {len(resources)} 项公开资源。",
            "footer_desc": " — 零构建开源社群知识库模板 · 内置纯合成演示数据",
            "kpi_sources_label": "示例双通道",
            "matrix_title": "八大实战场景工具选型矩阵（编程 / 办公入门 / 多模态 / OCR / 中转对比 / 代理协作 / AI4Science / 端侧部署）",
            "quick_chips": ["Agent", "评测", "算力", "避坑", "开源", "MCP"],
            "pulse_axis": ["10.10 示例启动", "10.25 基建对齐", "11.09 活跃峰", "11.26 最高峰", "11.28"],
            "group_members_total": 260,
            "main_group_members": 260,
            "coverage_days": len(daily_series),
            "total_records_all": total_records_all,
            "main_records": main_records,
            "main_member_messages": main_member_msgs,
            "last_updated": "2026-11-28 22:25 (+08:00)",
            "current_week": "2026-W48",
            "contribute_note": "本演示站点仅使用合成数据，真实聊天记录请勿上传公共仓库。",
        },
        "groups": [
            {
                "id": "main",
                "name": "核心交流群（示例主源）",
                "short": "核心群（示例）",
                "members": 260,
                "window": "50天合成示例 (10.10–11.28)",
                "records": main_records,
                "accent": "pine",
                "desc": "演示主群 50 天合成知识脉络：覆盖安全避坑、入门导引、命令行排障、工程实践与周度编年史。",
            },
            {
                "id": "external",
                "name": "外部群聊（匿名示例源）",
                "short": "外部群聊（示例）",
                "members": None,
                "window": "近30天匿名示例",
                "records": ext_records,
                "accent": "amber",
                "desc": "演示匿名聚合外部讨论（隐去群名与发言人身份）：前沿论文综述、MCP 协议、端侧量化与可验证工作流。",
            },
        ],
        "daily_series": daily_series,
        "categories": [
            {"id": "all", "name": "全部档案", "en": "ALL DOSSIERS"},
            {"id": "safety", "name": "新手与避坑", "en": "SAFETY & START"},
            {"id": "perks", "name": "免费羊毛", "en": "FREE QUOTAS"},
            {"id": "qa", "name": "高频 Q&A", "en": "FIELD Q&A"},
            {"id": "tools", "name": "工具与开源", "en": "TOOLS & OSS"},
            {"id": "builders", "name": "群友造物", "en": "COMMUNITY MADE"},
            {"id": "deep", "name": "硬核深读", "en": "DEEP READS"},
            {"id": "chronicle", "name": "编年史周报", "en": "CHRONICLE"},
            {"id": "events", "name": "活动与机会", "en": "EVENTS & JOBS"},
        ],
        "spotlight": [
            {
                "entry_id": "demo-sf-01",
                "variant": "danger",
                "kicker": "MN·01 · 安全红线",
                "badge": "避坑置顶",
                "badge_type": "danger",
                "title": "警惕第三方「代装 CLI + 付费插件」与未审计脚本风险",
                "summary": "官方工具均可通过官方包管理或商店免费获取；任何要求买激活插件或直接执行陌生安装包的行为务必先走沙箱。",
                "meta": "示例主源 · demo-main#0102",
                "cta": "查阅档案 →",
            },
            {
                "entry_id": "demo-pk-01",
                "variant": "amber",
                "kicker": "MN·02 · 示例卡片",
                "badge": "交互演示",
                "badge_type": "warning",
                "title": "开源算力额度与快捷口令复制交互（Demo 示例）",
                "summary": "演示如何渲染带一键复制按钮与倒计时状态的置顶精选卡，所有文案均可由 kb-data.json 驱动。",
                "copy_label": "复制演示口令 DEMO-ALMANAC-2026",
                "copy_value": "DEMO-ALMANAC-2026",
                "cta": "详情 →",
            },
            {
                "entry_id": "demo-cm-01",
                "variant": "pine",
                "kicker": "MN·03 · 模板架构",
                "badge": "开源模板",
                "badge_type": "success",
                "title": f"Group Almanac 与 {len(resources)} 项公开论文/开源库",
                "summary": "零构建纯静态策展前端；内含合成演示数据集与自动化隐私校验脚本，Fork 后替换 data/kb-data.json 即可上线。",
                "jump_view": "vault",
                "jump_label": f"浏览 {len(resources)} 项示例资源库",
                "cta": "详情 →",
            },
        ],
        "tool_matrix": [
            {
                "scenario": "日常写代码主力",
                "recommend": "强推理模型制定方案 + 高缓存命中编码模型并行实现",
                "alternative": "CLI Agent（Codex / Claude Code 等）配合单元测试驱动迭代",
                "caveat": "保持上下文前缀文档稳定以触发高缓存命中；单阶段收口后建议新开会话",
                "source": "MN #0511 · EX #101",
            },
            {
                "scenario": "纯办公 / 零基础入门",
                "recommend": "开箱即用桌面端助手（支持本地文档读写与分步教学提示词）",
                "alternative": "网页端多模态对话配合自定义「说人话」系统指令",
                "caveat": "勿将未审计第三方插件或含敏感表格的内部文档直接导入未知扩展",
                "source": "MN #0102, #0609",
            },
            {
                "scenario": "多模态与前端原型",
                "recommend": "专用图像/视频模型出素材 + 强前端代码模型写组件交互",
                "alternative": "单文件原生 HTML + SVG 绘制数据图表与交互式动效",
                "caveat": "切忌拿纯文本旗舰按量接口硬出海报图；复杂图元优先交给专用生图管线",
                "source": "EX #149",
            },
            {
                "scenario": "文档 / OCR 提取",
                "recommend": "新版多模态视觉理解模型配合结构化 Markdown / JSON 输出约束",
                "alternative": "专用版面恢复 + 开源 OCR 管线预处理后二次校对",
                "caveat": "遇到关键数字、表格错行或公式下标，务必做人工或程序断言二次复核",
                "source": "MN #0418",
            },
            {
                "scenario": "API 订阅 vs 中转渠道",
                "recommend": "主力高频研发走官方订阅或直连官方 API",
                "alternative": "多模型对比评测走合规聚合网关或本地开源权重",
                "caveat": "警惕偷偷改写 System Prompt 或强行截断 Prompt Cache 的低价野生中转",
                "source": "EX #128",
            },
            {
                "scenario": "网络代理与工具协同",
                "recommend": "TUN 规则分流 + 标准环境变量（HTTP_PROXY / HTTPS_PROXY）",
                "alternative": "MCP 协议统一挂载只读检索与工具文档服务器",
                "caveat": "禁止给公共/未验证 MCP Server 授予写磁盘或读取环境变量全权",
                "source": "MN #0418 · EX #119",
            },
            {
                "scenario": "AI4Science / 科研工作流",
                "recommend": "领域物理/化学约束检验 + 自动化基准评测脚本",
                "alternative": "文献结构化抽取与可复现实验日志归档",
                "caveat": "形式化编译通过不等价于物理意义无误，注意核对基准划分与数据泄漏",
                "source": "EX #156",
            },
            {
                "scenario": "后训练 / 端侧部署",
                "recommend": "依据实际 VRAM 与统一内存带宽选择 4-bit 量化与并发阈值",
                "alternative": "vLLM / SGLang 等标准推理引擎配合可验证奖励任务实验",
                "caveat": "区分系统内存与 GPU 显存上限，量化后务必重跑核心逻辑回归用例",
                "source": "EX #112, #141",
            },
        ],
        "entries": entries,
        "resources": resources,
    }
    return dataset


def main() -> None:
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    data = build_dataset()
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"DEMO_GENERATED: groups={len(data['groups'])}, days={len(data['daily_series'])}, "
        f"entries={len(data['entries'])}, resources={len(data['resources'])}"
    )


if __name__ == "__main__":
    main()
