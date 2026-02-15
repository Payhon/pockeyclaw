# PockeyClaw

移动个人 PC 智能体系统（iOS/Android + Mac Agent + Server Core）。

## 当前阶段
- FEAT-0001：文档治理体系（已完成）
- FEAT-0002：工程初始化（进行中）

## 目录
- `apps/mobile`：React Native + Expo（基于 VibeFast starter）
- `apps/agent-mac`：Mac Agent 二开目录（Moltis 接入）
- `services/server-core`：Go 服务端骨架
- `packages/protocol`：跨端共享协议类型
- `docs`：项目文档与看板

## 快速开始
```bash
pnpm install
pnpm run mobile:start
```

服务端健康检查：
```bash
pnpm run server-core:start
# open http://localhost:8080/healthz
```
