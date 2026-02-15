# server-core

PockeyClaw 核心服务端骨架（V1 MVP 阶段）。

## 目标
- 承载移动端与 PC Agent 的会话中继能力
- 提供设备绑定、命令分发、状态回传 API
- 与 Supabase（Auth/Postgres/Realtime）协同

## 当前状态（FEAT-0003）
- 已创建 Go 服务骨架与健康检查接口
- 已提供 FEAT-0003 所需的最小 auth/pairing API 占位：
  - `POST /v1/auth/session`
  - `POST /v1/devices/pair/request`
  - `POST /v1/devices/pair/confirm`
  - `GET /v1/devices?userId=<id>`
  - `POST /v1/devices/heartbeat`
- 已支持可选 Supabase 持久化（需配置 `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`）
- 可通过 `go run ./cmd/server` 本地启动

## 快速启动
```bash
cd services/server-core
go run ./cmd/server
```

打开 `http://localhost:8080/healthz` 应返回 `ok`。
