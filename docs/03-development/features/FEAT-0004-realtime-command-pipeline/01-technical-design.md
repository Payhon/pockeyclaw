# FEAT-0004 实时消息与命令通道 - 技术设计

- status: draft
- owner: codex
- last_updated: 2026-02-15
- related_feature: FEAT-0004
- version: v0.1.0

## 1. 方案概览
- 技术路径：以 server-core 作为统一实时入口（WebSocket 优先），承载 App 与 Agent 双向消息。
- 关键依赖：FEAT-0003 账号/设备绑定、Supabase 设备表、移动端与 Agent 网络能力。

## 2. 接口与数据结构
- API/事件：
  - `WS /v1/realtime`（鉴权后建立连接）
  - `device.status`（online/offline/heartbeat）
  - `command.send`（App -> Server -> Agent）
  - `command.ack`（Agent -> Server -> App）
  - `command.error`（Server -> App）
- 数据模型：
  - `realtime_sessions`（连接会话，userId/deviceId/lastSeen）
  - `commands`（id/deviceId/type/payload/status/createdAt）
  - `command_events`（id/commandId/eventType/message/createdAt）

### 2.1 消息 Envelope（草案）
统一结构用于 App/Server/Agent：
```
{
  "schemaVersion": "v1",
  "event": "command.send | command.ack | command.error | device.status",
  "requestId": "<uuid>",
  "deviceId": "<device-id>",
  "userId": "<user-id>",
  "timestamp": "<iso-8601>",
  "payload": { }
}
```

### 2.2 事件 Payload 草案
- `command.send`：
  - `commandId`、`type`、`payload`、`timeoutMs`
- `command.ack`：
  - `commandId`、`status`（success/failed/timeout）、`result`、`errorMessage?`
- `command.error`：
  - `commandId`、`reason`（agent_offline/auth_failed/timeout）
- `device.status`：
  - `status`（online/offline/heartbeat）、`lastSeen`

## 3. 关键流程
- 正常流程：
  1. App/Agent 连接实时入口并通过 token 鉴权。
  2. Agent 发送心跳，Server 更新设备在线状态并广播给 App。
  3. App 下发命令，Server 路由到目标 Agent。
  4. Agent 执行命令并回执，Server 转发给 App。
- 异常流程：
  - 连接断开时标记设备离线，命令超时后置为失败并通知 App。
  - 鉴权失败：拒绝连接并返回 `auth_failed` 错误事件。
  - 路由失败：当 Agent 不在线时返回 `command.error`，状态置为 failed。

## 4. 安全与权限
- 权限控制：连接 token 必须绑定 userId 与 deviceId；仅允许访问自己设备。
- 审计策略：命令投递与回执写入日志表，记录 requestId 与时间戳。
- 事件协议版本：`schemaVersion` 字段用于兼容升级。

## 5. 测试策略
- 单元测试：路由与状态机逻辑。
- 集成测试：App-Server-Agent 的命令投递与回执链路。
- 回归测试：设备列表/配对流程不受影响。

## 6. 兼容性与迁移
- 向后兼容：保留现有 REST 设备列表接口。
- 数据迁移：新增 `realtime_sessions`/`commands`/`command_events` 表（待 Supabase 迁移）。
