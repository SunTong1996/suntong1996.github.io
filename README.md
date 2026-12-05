# 孙桐的个人网站

个人主页：[https://github.suntong.top](https://github.suntong.top)

化学竞赛教育 × AI 产品 × 科研技术的双线主页：个人介绍、经历、进行中的项目（AIChO / Molearn / StockQuant / AI-Care 等）、技术栈、科研成果（论文与教材）、**预约时间**与联系方式。

## 技术栈

- 纯静态：HTML5 + CSS3（Grid/Flex）+ 原生 JavaScript，无构建步骤
- Font Awesome 图标（CDN）
- GitHub Pages 部署（Jekyll Actions，`main` 分支根目录）

## 目录结构

```
index.html              主页（单页，锚点导航）
css/style.css           全部样式（含明暗主题变量）
js/main.js              交互：主题、滚动、打字机、预约日历与弹窗
data/availability.json  预约可用性快照（仅 日期/时段/状态，无日程细节）
docs/孙桐简历.pdf       简历下载
images/                 头像、favicon
tools/availability-refresh.md  预约数据刷新说明
```

## 本地预览

```bash
python -m http.server 8000
# 打开 http://127.0.0.1:8000
```

> 预约日历通过 `fetch` 读取 `data/availability.json`，请使用本地 HTTP 服务预览，直接双击 HTML（file://）会显示邮件兜底。

## 预约日历维护

对 Qoder 说「刷新主页日程」即可：从 Notion 三个日程来源拉取未来 14 天时间块，仅输出 free/busy 状态写入 `data/availability.json`，提交后 GitHub Pages 自动部署。详见 `tools/availability-refresh.md`（隐私红线：JSON 不含任何日程标题/地点）。

## 其他工具

- `tools/gpt_export_analyzer.py`：分析 ChatGPT 导出的 `conversations.json` 并输出统计报告
- `projects/llm-api-pricing-scraper/`：LLM API 定价抓取（GitHub Actions 每日更新）
