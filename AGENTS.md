# AGENTS.md

## 项目协作基线
- 本项目目标：构建可真实使用、可分享、可发布的移动个人 PC 智能体产品。
- 协作原则：产品负责人做决策，工程实现必须透明、可追溯、可回滚。

<!-- DOC_GOVERNANCE_START -->
## 文档治理（强制）

### 1) 文档优先原则
1. 无功能规格文档（`00-feature-spec.md`）不得开始编码。
2. 文档是开发入口，不是附属品。
3. 开发完成必须回写文档并更新看板。

### 2) 文档根目录与层级
- 根目录固定：`docs/`
- 目录和模板遵循：`docs/00-governance/` 与 `docs/00-governance/templates/`
- 功能文档路径：`docs/03-development/features/FEAT-xxxx-<slug>/`

### 3) 文档生命周期
`draft -> approved -> in_progress -> done -> archived`

### 4) 文档新增触发条件
- 新功能开发
- 重大重构
- 安全策略变更
- 对外接口/协议变更

### 5) 文档更新触发条件
- 实现方案变更
- 数据结构或接口字段变更
- 测试结果变化
- 发布范围或回滚策略变化
- 看板状态变化

### 6) 命名规范
- 功能编号：`FEAT-xxxx`
- 功能目录：`FEAT-xxxx-<slug>`（kebab-case）
- 固定文件顺序：`00-feature-spec.md`、`01-technical-design.md`、`02-implementation-log.md`、`03-test-report.md`、`04-release-note.md`

### 7) 责任人规范
- 每个功能文档必须标注 `owner`。
- 责任人负责文档与实现一致性。

### 8) 验收规范（DoD）
功能标记完成前必须同时满足：代码、测试、文档、看板四项同步完成。

### 9) PR/提交检查项（必须包含）
- [ ] 文档已新增/更新（如适用）
- [ ] `board.md` 状态已同步
- [ ] 风险与回滚说明已更新

### 10) 语言规范
- 文档默认中文。
- 必要术语可中英并列。
<!-- DOC_GOVERNANCE_END -->
