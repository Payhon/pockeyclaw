# FEAT-0003 账号与设备绑定 - 发布说明

- status: in_progress
- owner: codex
- last_updated: 2026-02-14
- related_feature: FEAT-0003
- version: v0.6.0

## 1. 本次变更
- 初始化 FEAT-0003 文档包与实施范围。
- 新增 server-core 最小 auth/pairing API 占位实现。
- 新增 mobile 端 devices API 客户端占位。
- 新增移动端“我的设备”页面与 Tab 入口（配对码展示 + 设备列表）。
- 设备列表/配对请求改为使用 Supabase 会话 userId。
- server-core 增加 Supabase 持久化（devices/pair_requests）支持。
- 新增 Supabase 持久化集成测试（需要 Supabase 环境变量）。
- 新增 agent-mac 配对桥接脚本（`apps/agent-mac/bridge/pairing.sh`）。

## 2. 影响范围
- 影响 mobile 端已登录用户的导航与设备管理页面。

## 3. 升级步骤
1. 按 00/01 文档执行代码实现。
2. 完成后回填测试结果与发布说明。

## 4. 回滚步骤
1. 若本阶段中止，回退看板状态到 Backlog。
2. 在实施日志记录中止原因。

## 5. 已知问题
- Supabase CLI 未安装且缺少项目配置，迁移与 RLS 未验证。
