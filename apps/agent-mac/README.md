# agent-mac

Mac 智能体运行环境（基于 Moltis 二次开发）的本地目录。

## 目标
- 提供与服务端的安全连接与设备配对能力
- 执行来自移动端的文本命令（含风险分级）
- 回传执行进度与结果

## 当前阶段（FEAT-0002）
- 已创建目录与接入边界说明
- 下一步在 FEAT-0003/FEAT-0004 完成 Moltis fork 与协议接入

## 计划结构
- `runtime/`：Agent 运行时配置与启动脚本
- `bridge/`：与 server-core 的通信桥接层
- `docs/`：Agent 内部开发说明
