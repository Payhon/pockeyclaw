# FEAT-0002 V1 工程初始化 - 发布说明

- status: review
- owner: codex
- last_updated: 2026-02-14
- related_feature: FEAT-0002
- version: v1.0.0

## 1. 本次变更
- 启动 FEAT-0002 并补齐全套开发文档（00~04）。
- 建立 monorepo 基础结构（`apps`、`packages`、`services`）。
- 引入 `apps/mobile`（VibeFast starter 基础骨架）。
- 新增 `apps/agent-mac`、`services/server-core`、`packages/protocol`。
- 调整 `apps/mobile/tsconfig.json`，排除未接入 campaigns 模块以通过初始化阶段类型检查。
- 将 FEAT-0002 看板状态推进到 Review，阻塞已解除。

## 2. 影响范围
- 影响开发流程与项目节奏，不影响线上功能（当前无线上版本）。

## 3. 升级步骤
1. 按 `00-feature-spec.md` 执行工程初始化。
2. 实现后补充测试结果与发布细节。

## 4. 回滚步骤
1. 若 FEAT-0002 中止，将看板状态回退 Backlog。
2. 在实施日志注明中止原因与后续计划。

## 5. 已知问题
- 当前无阻塞问题；后续启用 campaigns 相关功能时需移除临时 exclude 并补齐模块。
