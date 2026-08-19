---
title: 同步与备份
description: 基于自有对象存储的多端同步、SQLite 快照级灾备，以及 Markdown 归档导出。
group: 集成
order: 2
---

NoteFast 的同步与灾备围绕一个原则设计：**你的数据只是文件，存放在你自己的存储里**。

## 多端同步

多设备同步走**对等模型**：各端直接读写你自己的对象存储（S3 兼容或 WebDAV），没有中心服务器。任何一端写入后，其余端自动拉取合并。配置入口在设置页，填入存储凭据即可。

## 数据库备份（完整灾备）

数据库备份是 SQLite 的一致性快照，覆盖实例的全部数据：blocks、引用、向量、FTS、AutoLink 等。

### 配置

1. 打开 Web「设置 → 数据库备份」
2. 填写 S3 兼容存储（AWS / R2 / MinIO）
3. 设置间隔（默认 1 小时）与保留天数（默认 30）
4. 「测试连接」→「立即备份」

配置落盘在 `data/backup.config.json`（建议权限 `0600`）。密钥不会通过 API 明文回传；保存时传 `***set***` 表示沿用旧值。

### 快照流程

互斥锁 → `VACUUM INTO` 生成一致快照 → `PRAGMA quick_check` + SHA-256 校验 → 上传对象与 `.manifest.json` → 按保留策略清理过期恢复点。

### 恢复（停服务 + CLI）

**必须先停止 NoteFast**（Compose：`docker compose stop notefast`）。CLI 不做占用探测——在 WAL 模式下强行占用写锁既不可靠，也可能干扰仍在运行的实例。

```bash
# 1. 停止 NoteFast
docker compose stop notefast   # 或等价操作

# 2. 预演（可选）
bun --filter @notefast/server backup:restore -- \
  --data-dir ./data \
  --object-key notefast/snapshots/....db \
  --dry-run

# 3. 正式恢复（需 --yes）
bun --filter @notefast/server backup:restore -- \
  --data-dir ./data \
  --object-key notefast/snapshots/....db \
  --yes

# 4. 启动服务
docker compose start notefast
```

恢复前会校验 manifest、SHA-256、`quick_check` 与 schema 版本；现有 `notefast.db` / WAL / SHM 会移入 `data/rollback-<timestamp>/` 兜底。写入顺序为 `write staging → fsync(file) → rename → fsync(dir)`，避免崩溃后留下空库。Web **不提供**一键覆盖恢复。

## Markdown 归档

设置页「Markdown 归档」可选单一目标：LocalFS / S3 / WebDAV，把文档以 `.md` 单向推送出去：

- 文件名：`<标题 slug>--<docId前缀>.md`
- 正文带 YAML frontmatter（tags / 时间 / `notefast_id`）
- 清单 `notefast-archive.manifest.json` 负责清理已删除/改名文档的陈旧文件

> 归档只含正文与 frontmatter，**会丢失引用图、向量等关系数据**。它是可读副本与内容主权的保障，完整灾备请使用数据库备份。

## 文档分享

单篇文档可生成只读公开链接，支持 1 / 7 / 30 天过期。关闭分享后旧链接立即失效；重新开启会生成全新链接，旧链接不可恢复。
