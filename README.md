# Group Almanac · 群智图鉴

**面向中文技术社群的「东方现代杂志高定风」纯静态知识库与活跃脉搏观测台模板（零构建依赖 · 开箱即用）**

[![Deploy GitHub Pages](https://github.com/WenNinghan/group-almanac/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/WenNinghan/group-almanac/actions/workflows/deploy-pages.yml)
![Zero Build](https://img.shields.io/badge/build-zero--build%20static-0f766e)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

🔗 **在线演示站（GitHub Pages · 内置合成演示数据）**：  
[https://wenninghan.github.io/group-almanac/](https://wenninghan.github.io/group-almanac/)

> [!NOTE]
> **隐私边界声明**：本公开仓库与演示站**完全不包含任何真实聊天记录、个人微信号/邮箱、未公开群体名称或活动邀请码**。默认内置的 `site/data/kb-data.json` 由 `scripts/generate_demo_data.py` 生成，100% 为合成演示数据，专为交互体验、前端二次开发与样式预览设计。

---

## 核心特性

1. **「昼 · 宣纸高定 × 夜 · 墨曜展馆」双主题杂志美学**
   - 非对称双栏 Hero 版头、细线网格宣纸纹理与可切换深色夜览主题，用户偏好持久化保存至 `localStorage`。
2. **原生零依赖 SVG 双层 50 日活跃脉搏观测台**
   - 底层频次柱状图 + 上层三次贝塞尔曲线与面积渐变 + 关键日期菱形里程碑标尺，鼠标悬停或键盘聚焦任意日期即时联动里程碑读数。
3. **四视图知识工作台**
   - **策展画廊**：高信息密度原子卡片（支持状态印章、收藏夹、避坑高亮、快捷命令复制与分页加载）。
   - **紧凑目录**：年鉴表格视图，方便高密度横向扫描。
   - **全量资源与论文库 Vault**：按学术论文、GitHub 开源、模型评测、深度文章、工具文档与群文件 6 大类型切面筛选。
   - **编年史轴**：按日期纵向梳理社区演进历程。
4. **Raycast 风格 `⌘K` / `Ctrl+K` 全局命令面板**
   - 跨「精选档案 + 资源库」双路加权瞬时检索，支持 `↑ ↓` 与 `Enter` 键盘直达。
5. **丝滑滑出式阅读抽屉与一键微信转发**
   - 支持上下份档案切换、标签联动跳转，以及一键生成结构化纯文本直接粘贴回微信群。
6. **数据驱动置顶与八大场景选型矩阵**
   - 支持折叠式横评对照表，方便新人一屏查清工具选型与避坑要点。

---

## 30 秒本地启动预览

不需要 `Node.js` 构建流水线或任何 npm 打包步骤，拉取仓库后用一行 Python 启动静态服务即可浏览：

```bash
git clone https://github.com/WenNinghan/group-almanac.git
cd group-almanac
python -m http.server 8800 -d site
```

然后打开浏览器访问：[http://localhost:8800](http://localhost:8800)

---

## 接入你们自己的社群数据

1. **只读本地提取与脱敏统计**：可配合 [local-chat-insights](https://github.com/WenNinghan/local-chat-insights) 对已获本人授权的本地数据库副本进行只读统计、四维对账与分段摘要提取。
2. **生成标准 `kb-data.json`**：对照 [docs/data-schema.md](docs/data-schema.md) 的字段说明组装你们的真实档案、每日活跃序列与去重资源链接，替换覆盖本地的 `site/data/kb-data.json`。
3. **运行结构与隐私红线校验**：
   ```bash
   python scripts/validate_dataset.py site/data/kb-data.json
   ```
   校验脚本会检查字段完整度，并自动拦截遗漏的 `xsec_token`、原始 `wxid_`、手机号、个人邮箱及未替换匿名占位符。
4. **私有托管建议**：如果你的真实数据包含社群内专属福利码、校内贴士或联系人方式，强烈建议仅保留此公开仓库作为前端代码上游，将填充真实数据后的 `site/` 目录独立部署到私密预览站点（如腾讯云 EdgeOne Pages、Cloudflare Pages 或私有仓库 GitHub Pages）。

---

## 目录结构

```text
group-almanac/
├── .github/workflows/deploy-pages.yml   # GitHub Actions 校验并自动发布 site/ 至 Pages
├── docs/data-schema.md                  # kb-data.json 数据格式规范
├── scripts/
│   ├── generate_demo_data.py            # 生成本仓库公开预览用的纯合成演示数据
│   └── validate_dataset.py              # JSON Schema + PII 隐私规则校验器
├── site/                                # 零构建纯静态站点产物（可直接部署任意静态托管）
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── data/kb-data.json
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## 参与贡献

如果你想帮朋友们一起改进前端视觉审美、加新的统计图表或完善搜索交互，欢迎阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 后直接提 Issue 或 Pull Request！
