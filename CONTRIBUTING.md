# 参与共创 · Contributing Guide

欢迎一起来打磨 **Group Almanac（群智图鉴）** 的视觉细节、交互体验与工程工具链！

## 本地预览方式

由于浏览器出于安全策略限制直接以 `file://` 协议通过 `fetch()` 读取本地 JSON 文件，请使用任意静态文件服务器预览 `site/` 目录：

```bash
git clone https://github.com/WenNinghan/group-almanac.git
cd group-almanac
python -m http.server 8800 -d site
```

随后在浏览器打开 `http://localhost:8800`。

> 当前前端为零构建依赖（原生 HTML / CSS / Vanilla JS），修改 `site/index.html`、`site/styles.css` 或 `site/app.js` 后刷新浏览器即可立即看到效果。

## 常见贡献方向

- **视觉与排版优化**：宣纸/墨曜双主题色彩微调、移动端 Drawer/Matrix 适配、动效与无障碍细节提升。
- **前端新能力**：多关键字权重高亮、自定义分组导出 Markdown、更多 SVG 统计维度（如标签云或周频对比）。
- **校验脚本完善**：增强 `scripts/validate_dataset.py` 的链接检查与匿名脱敏校验规则。

## 提交 PR 前自检清单

1. 修改 `site/app.js` 后请确认无语法报错：
   ```bash
   node --check site/app.js
   ```
2. 如修改了示例数据结构或生成器，请重新生成并校验通过：
   ```bash
   python scripts/generate_demo_data.py
   python scripts/validate_dataset.py site/data/kb-data.json
   ```
3. **严禁向任何公开分支或 PR 提交真实微信聊天记录、个人微信号、私人邮箱、未脱敏群昵称或内部邀请码**。如果仅用于自己或小圈子托管真实数据，请在本地修改并通过 `.gitignore` 隔离开源提交历史。
