# Group Almanac · `kb-data.json` 数据结构规范

前端完全由单一 JSON 文件 [site/data/kb-data.json](../site/data/kb-data.json) 驱动，不依赖任何后端服务或前端构建器。只需生成符合本规范的 JSON 文件并覆盖替换，即可立即上线一套全新的社群知识库。

---

## 顶层字段

| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `meta` | `object` | 是 | 站点标题、副标题、版本条文、总统计数字、更新时间、快捷词条 |
| `groups` | `array<object>` | 是 | 数据来源列表（用于渲染来源筛选卡片及徽标颜色） |
| `daily_series` | `array<object>` | 是 | 每日消息活跃序列（驱动双层 SVG 脉搏图与里程碑读数） |
| `categories` | `array<object>` | 是 | 知识库分类条（首项固定 `id: "all"`） |
| `spotlight` | `array<object>` | 否 | 首页「镇馆置顶」三栏卡片（若省略，前端自动提取前 3 个 `featured: true` 档案） |
| `tool_matrix` | `array<object>` | 是 | 折叠式「多场景工具选型矩阵」表格行 |
| `entries` | `array<object>` | 是 | 核心原子精华档案列表（支撑画廊、目录表、编年史轴与详情抽屉） |
| `resources` | `array<object>` | 是 | 去重后的全量论文、仓库、模型、长文与文件直链库（支撑 Vault 视图） |

---

## 核心对象定义

### 1. `groups[]`
```json
{
  "id": "main",
  "name": "核心交流群（示例）",
  "short": "核心群",
  "members": 260,
  "window": "50天窗口",
  "records": 14820,
  "accent": "pine",
  "desc": "来源简介"
}
```
- `accent` 可选值：`pine` / `amber` / `cobalt` / `plum`。
- 匿名外部来源可将 `members` 设为 `null`，前端会自动显示「匿名脱敏」而非具体人数。

### 2. `daily_series[]`
```json
{
  "date": "2026-11-26",
  "member_messages": 1280,
  "total_records": 1340,
  "active_accounts": 96,
  "milestone": "当日关键里程碑说明",
  "is_peak": true
}
```

### 3. `entries[]`
```json
{
  "id": "demo-sf-01",
  "code": "MN·01",
  "group": "main",
  "category": "safety",
  "featured": true,
  "priority": 100,
  "title": "档案标题",
  "summary": "一句话核心结论（在卡片列表显示）",
  "details": ["详细要点 1", "详细要点 2"],
  "caveat": "避坑提示（非空时在抽屉顶部红色高亮框展示）",
  "status": "避坑置顶",
  "status_type": "danger",
  "active": true,
  "deadline": "",
  "tags": ["安全红线", "环境排查"],
  "copy_label": "按钮文案（可选）",
  "copy_value": "一键复制的命令或口令（可选）",
  "links": [{ "label": "外部参考", "url": "https://example.org" }],
  "source": "demo-main#0102",
  "date": "2026-11-26"
}
```
- `status_type` 可选值：`danger` / `warning` / `success` / `info` / `muted`。
- `active: false` 时条目在「仅看有效」模式下自动隐藏，仅在「含历史归档」中可见。

### 4. `resources[]`
```json
{
  "id": "res-001",
  "type": "github",
  "title": "项目标题与说明",
  "url": "https://github.com/...",
  "host": "github.com",
  "group": "main",
  "date": "2026-11-28",
  "source": "demo-main#0301"
}
```
- `type` 可选值：`paper` / `github` / `model` / `article` / `tool` / `file`。
- 对于群共享文件（`file`），`url` 可置空字符串 `""`，卡片按钮会自动切换为「复制文件名」。

---

## 数据提交前校验

任何数据变更均建议运行仓库自带校验脚本检查结构完整性与 PII 隐私红线：

```bash
python scripts/validate_dataset.py site/data/kb-data.json
```
