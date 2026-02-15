# FEAT-0003 账号与设备绑定 - 测试报告

- status: in_progress
- owner: codex
- last_updated: 2026-02-15
- related_feature: FEAT-0003
- version: v0.6.0

## 1. 测试范围
- 登录链路、设备配对链路、设备列表权限。

## 2. 测试环境
- 本地开发机（macOS）

## 3. 用例结果
| 用例ID | 描述 | 结果 | 备注 |
|---|---|---|---|
| TC-001 | 文档初始化完成 | Pass | 已创建 00~04 |
| TC-002 | `POST /v1/auth/session` 返回 userId/token | Pass | 本地联调通过 |
| TC-003 | `POST /v1/devices/pair/request` 返回配对码 | Pass | 本地联调通过 |
| TC-004 | `POST /v1/devices/pair/confirm` 创建设备 | Pass | 本地联调通过 |
| TC-005 | `GET /v1/devices?userId=...` 返回已绑定设备 | Pass | 本地联调通过 |
| TC-006 | mobile 类型检查（新增 devices API 后） | Pass | `pnpm --filter native run check-types` 通过 |
| TC-007 | 设备列表页面可渲染并触发配对码请求 | Not Run | 需手动验证 |
| TC-008 | Supabase 持久化写入 devices/pair_requests | Not Run | 缺 Supabase CLI 与 SUPABASE_PROJECT_ID |
| TC-009 | server-core 内存态配对/设备列表测试 | Pass | `GOCACHE=/tmp/go-build-cache go test ./cmd/server` |
| TC-010 | server-core Supabase 持久化集成测试 | Not Run | 缺 Supabase CLI 与环境变量 |
| TC-011 | agent-mac 配对桥接脚本可完成 confirm | Not Run | 需手动验证 |
| TC-012 | 设备心跳接口更新 online/last_seen | Not Run | 需补跑 `go test ./cmd/server` |

## 4. 缺陷与风险
- Supabase CLI 未安装且缺少项目配置，迁移与 RLS 未验证。

## 5. 结论
- 是否可发布：No
- 后续行动：补跑 server-core 测试并验证心跳回传联调。
