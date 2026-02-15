# FEAT-0001 M0 文档治理先行 - 技术设计

- status: done
- owner: codex
- last_updated: 2026-02-14
- related_feature: FEAT-0001
- version: v1.0.0

## 1. 方案概览
- 技术路径：通过目录规范 + 模板 + 流程文档建立统一文档接口。
- 关键依赖：仓库根目录 Markdown 文档，无外部依赖。

## 2. 文档接口
- 固定根目录：`docs/`
- 固定生命周期：`draft -> approved -> in_progress -> done -> archived`
- 固定功能文档序列：`00` 到 `04`

## 3. 关键流程
- 开发前：先建 `00-feature-spec.md`
- 开发中：维护 `02-implementation-log.md`
- 开发后：更新测试报告、发布说明、看板

## 4. 异常处理
- 紧急修复可先改代码后补文档，但需 24 小时内补齐并记录原因。

## 5. 可维护性
- 所有模板集中在 `docs/00-governance/templates/`，避免重复造轮子。
