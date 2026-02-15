# FEAT-0003 账号与设备绑定 - 技术设计

- status: in_progress
- owner: codex
- last_updated: 2026-02-15
- related_feature: FEAT-0003
- version: v0.3.0

## 1. 方案概览
1. App 侧使用 Supabase Auth 建立用户会话。
2. server-core 提供配对 API，管理 pairing token 与设备绑定。
3. server-core 支持内存态与 Supabase PostgREST 持久化双模式。
4. Agent 侧通过配对令牌与用户账号建立映射。

## 1.1 Agent 配对桥接
- `apps/agent-mac/bridge/pairing.sh` 作为最小可用桥接脚本。
- `apps/agent-mac/bridge/heartbeat.sh` 作为最小在线状态回传脚本。
- 由本地 Agent 运行时读取配对码，向 server-core 发送 `POST /v1/devices/pair/confirm`。
- Agent 定时调用 `POST /v1/devices/heartbeat` 更新设备在线状态与 last_seen。
- 主要入参：`PAIR_CODE`（必填）、`DEVICE_ID`、`DEVICE_NAME`、`DEVICE_PLATFORM`、`SERVER_CORE_URL`。

## 2. 接口草案
- `POST /v1/auth/session`
- `POST /v1/devices/pair/request`
- `POST /v1/devices/pair/confirm`
- `GET /v1/devices`
- `POST /v1/devices/heartbeat`

## 3. 数据模型草案
- `users`
- `devices`（新增）
- `device_grants`（已存在于 starter backend，可扩展）
- `pair_requests`（新增）

## 4. 安全策略
- 配对请求必须一次性 token + TTL。
- 高风险操作需绑定用户与设备双向校验。

## 4.1 持久化实现说明
- 当配置 `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` 时，server-core 使用 PostgREST 直连 `devices` 与 `pair_requests`。
- 未配置时退回内存态，便于本地快速联调。

## 5. 测试策略
- 登录成功/失败用例。
- 配对成功/重复配对/过期 token 用例。
- 设备列表权限隔离用例。
