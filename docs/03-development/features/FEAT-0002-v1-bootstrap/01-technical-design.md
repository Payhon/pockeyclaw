# FEAT-0002 V1 工程初始化 - 技术设计

- status: done
- owner: codex
- last_updated: 2026-02-14
- related_feature: FEAT-0002
- version: v1.0.0

## 1. 方案概览
通过“先目录、后运行、再校验”的方式建立基础工程：
1. 顶层 monorepo 结构先行。
2. `apps/mobile` 先落 Expo 可运行工程。
3. `apps/agent-mac` 与 `services/server-core` 先落骨架和启动文档。
4. `packages/protocol` 先定义占位协议目录和约定，避免后续各端各写一套。

## 2. 目标结构（V1）
- `apps/mobile/`
- `apps/agent-mac/`
- `services/server-core/`
- `packages/protocol/`
- `docs/`（已完成治理）

## 3. 技术路径
- 移动端：React Native + Expo（通过 `vf init` 生成）。
- Agent：Rust（Moltis fork 二开路径，先文档化接入边界）。
- 服务端：MVP 阶段以 Supabase + server-core 组合，先建接口骨架。
- 协议：在 `packages/protocol` 统一事件命名、命令状态与错误码。

## 4. 异常处理
- 若 `vf init` 与现有目录冲突，优先保留 docs 与治理结构，移动端工程放入 `apps/mobile` 子目录。
- 若 Moltis fork 方式暂未定，先以接入文档占位，不阻塞主工程骨架。

## 5. 测试策略
- 初始化后执行最小验证：目录存在、关键 README 存在、移动端可启动命令可执行。
- 本阶段不追求业务自动化测试覆盖。

## 6. 交付物
- 工程骨架目录
- 各子工程 README
- 看板状态同步
- FEAT-0002 实施日志/测试报告/发布说明持续更新
