# 命名与版本规范

## 1. 功能编号
- 格式：`FEAT-xxxx`（四位数字）
- 示例：`FEAT-0001`

## 2. 功能目录命名
- 格式：`FEAT-xxxx-<slug>`
- slug 规则：小写英文 + 连字符（kebab-case）
- 示例：`FEAT-0001-m0-documentation-governance`

## 3. 文件命名（固定顺序）
- `00-feature-spec.md`
- `01-technical-design.md`
- `02-implementation-log.md`
- `03-test-report.md`
- `04-release-note.md`

## 4. 文档状态字段（建议放在文件头）
- `status`: draft | approved | in_progress | done | archived
- `owner`: 负责人
- `last_updated`: YYYY-MM-DD
- `related_feature`: FEAT-xxxx

## 5. 版本标记
- 文档版本使用语义化：`vMAJOR.MINOR.PATCH`
- 初始创建为 `v0.1.0`
- 大改结构：MAJOR +1
- 补充小节：MINOR +1
- 文案修订：PATCH +1
