# FEAT-0003 账号与设备绑定 - 实施日志

- status: in_progress
- owner: codex
- last_updated: 2026-02-15
- related_feature: FEAT-0003
- version: v0.6.0

## 2026-02-14
1. 创建 FEAT-0003 文档目录与 00/01 初稿。
2. 确认 FEAT-0003 依赖 FEAT-0002 工程骨架。
3. 将看板中 FEAT-0003 从 Backlog 迁移到 In Progress。
4. 在 `services/server-core/cmd/server/main.go` 增加最小 auth/pairing API：
   - `POST /v1/auth/session`
   - `POST /v1/devices/pair/request`
   - `POST /v1/devices/pair/confirm`
   - `GET /v1/devices?userId=<id>`
5. 在 mobile 端新增设备能力 API 客户端：
   - `src/features/devices/api.ts`
   - `src/features/devices/types.ts`
6. 通过本地链路联调验证：session -> pair request -> pair confirm -> devices list。
7. 新增移动端“我的设备”页面与 Tab 入口，展示设备列表与配对码。
8. 设备列表/配对请求接入 Supabase 会话 userId（优先取 session.user.id）。
9. server-core 增加 Supabase 持久化 store（devices/pair_requests），默认无配置时退回内存态。
10. 新增 Supabase 迁移脚本：`packages/backend/supabase/migrations/20260214000100_feat_0003_devices_pairing.sql`。
11. 更新 backend 类型 `packages/backend/src/types/database.ts` 增补 devices/pair_requests。
12. 增加 server-core 内存态配对/设备列表测试，覆盖配对码消费与过期场景。
13. 通过设置 `GOCACHE=/tmp/go-build-cache` 运行 `go test ./cmd/server`，验证内存态配对与设备列表测试通过。
14. 将 FEAT-0003 迁移脚本落在 backend Supabase CLI 默认目录，便于 `pnpm --filter @vibefast/backend db:push` 执行。
15. 新增 Supabase 持久化集成测试（可选运行，需配置 `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`）。
16. 盘点本地环境后确认当前缺少 Supabase CLI 与 `SUPABASE_PROJECT_ID` 配置，暂无法执行迁移与持久化验证。
17. 更新看板阻塞项，等待 Supabase CLI 安装与项目配置完成后继续。
18. 新增 agent-mac 配对桥接脚本 `apps/agent-mac/bridge/pairing.sh`，支持本地输入配对码完成 `pair/confirm`。

## 2026-02-15
1. server-core 新增设备心跳接口 `POST /v1/devices/heartbeat`，用于在线状态回传与 last_seen 更新。
2. store 增加 `UpdateDeviceStatus`，内存态与 Supabase 持久化均支持更新 online/last_seen_at。
3. 新增 agent-mac 心跳脚本 `apps/agent-mac/bridge/heartbeat.sh`（DEVICE_ID/DEVICE_ONLINE）。
4. 新增内存态心跳更新测试 `TestMemoryStoreUpdateDeviceStatus`。

## 待执行
1. 运行 Supabase 迁移并验证 RLS 与数据写入。
2. 继续完善 App/Agent 双端配对协作流程（状态回传定时化）。
3. 回填发布说明并准备 FEAT-0003 评审。
