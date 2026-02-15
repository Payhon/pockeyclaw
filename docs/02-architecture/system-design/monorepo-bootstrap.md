# FEAT-0002 工程骨架结构说明

- last_updated: 2026-02-14
- related_feature: FEAT-0002

## 顶层结构
- `apps/mobile`：移动端 APP（Expo + React Native）
- `apps/agent-mac`：Mac Agent（Moltis 二开占位）
- `services/server-core`：核心服务骨架（Go）
- `packages/protocol`：共享协议类型
- `packages/backend`：VibeFast Supabase 后端工具包
- `packages/ui`：共享 UI 包

## 当前状态
- 工程骨架已落地
- server-core 健康检查可运行
- mobile 类型检查已通过（已在初始化阶段排除未接入 campaigns 模块）
