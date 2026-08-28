---
title: 同步与归档
description: 基于自有对象存储的多端增量同步（对等协议），以及单向 Markdown 归档——两条独立的通道。
group: 集成
order: 2
---

> 此篇已拆分为两篇更详细的文档：[同步与归档](/docs/sync)（本主题）与[备份与恢复](/docs/backup-restore)。

NoteFast 的数据流通围绕一个原则：**你的数据存放在你自己的存储里**。两条相互独立的通道：

- **多端同步** — 双向增量，多台设备保持同一份知识库 → 见 [同步](/docs/sync)
- **Markdown 归档** — 单向推送 `.md` 可读副本 → 见 [同步与归档](/docs/sync)
- **数据库备份** — SQLite 快照级灾备 → 见 [备份与恢复](/docs/backup-restore)

单篇文档的只读分享（可过期链接）见 [同步与归档 · 文档分享](/docs/sync#文档分享)。
