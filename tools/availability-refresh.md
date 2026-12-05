# 主页预约数据刷新说明

主页「预约时间」区块读取 `data/availability.json`，只包含「日期 / 时段 / 状态（free|busy）」，**不包含任何日程标题、地点或人员信息**。

## 数据来源（Notion）

| 来源 | 用途 |
|---|---|
| 「课程和直播日程」`collection://fbf74b26-0ea8-425a-b4d2-a524a37eecc8` | 周六 Lecture（08:30–12:30）标记为不可用 |
| 「孙桐的日程表」`collection://0ad73577-4caf-43be-b332-1eed444dc0a9` | 有时刻的会议/安排（is_datetime=1）与时段重叠即不可用 |
| 「2026 年 12 月｜事项总览」`collection://f698b556-2bb4-8391-bc89-07f6da2a9875` | 个人日历快照（三餐/例行安排等），同样只取时刻，全天事件忽略 |

## 刷新流程

1. 对 Qoder 说一句：「**刷新主页日程**」。
2. 助手通过 Notion MCP 拉取未来 14 天三个来源的**时间字段**（丢弃所有标题与地点）。
3. 按 09:00–21:00 / 60 分钟槽计算 busy，写入 `data/availability.json`（字段白名单：date / start / status）。
4. 本地预览确认后 commit + push（GitHub Pages 自动部署）。

## 规则

- 时区固定 Asia/Shanghai；`window` 字段可调整天数/起止小时/槽粒度。
- 过去时段由前端动态置灰（`past`），无需写入 JSON。
- 全天事件（还款、会员日等）不阻塞任何时段。
- 隐私红线：JSON 中禁止出现任何日程标题/地点/人员字段；发布前用 `grep -i "活动\|事项\|地点" data/availability.json` 校验应无结果。
