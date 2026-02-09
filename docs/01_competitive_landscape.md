# 01 — Competitive landscape

> 目标：输出“能力矩阵 + 关键差异”，找到 agent-first、最少摩擦、可编程审批/策略的空白点。

## 参照维度

- Agent-first（是否为 agent 交互与工具调用设计）
- 钱包能力（EVM/Solana、多链、USDC 等）
- 托管/密钥模型（托管、MPC、可导出、非托管）
- 可编程策略/审批（policy、allowlist、limits、human-in-the-loop）
- Fiat rails（checkout、payment link、issuing）
- 准入/合规门槛（issuing/KYC/风控/额度）
- 集成摩擦（SDK、API、开发者体验）

## 能力矩阵（简版）

| 类别 | 产品/平台 | 主要能力 | 优势 | 对 PoC 的启示 |
|---|---|---|---|---|
| Agent 支付编排 | Payman | 面向 agent 的支付/支出编排与可批准流程 | agent-first、强调审批/控制 | 直接对标：我们需要“最少步骤 + 可控” |
| Wallet/托管 | Privy | 嵌入式钱包、EVM+Sol、可 server-controlled、强调策略/控制 | 上线快、适合 agent 钱包与 policy 底座 | PoC 优先复用/对接 |
| Wallet/托管 | Circle Programmable Wallets | 企业级可编程钱包能力 | 稳健、面向企业 | 作为备选或 Phase 2 |
| Wallet/AA | Coinbase Developer Platform（Smart Wallet） | 智能钱包/账户抽象方向（偏 EVM） | EVM 生态与 AA 体验 | 作为 EVM-only 备选 |
| Wallet/嵌入式 | Dynamic | 认证 + 钱包相关能力 | 快速集成 | 备选 |
| Issuing | Stripe Issuing | 虚拟/实体卡 issuing 与卡支付基础设施 | 生态强 | Phase 2（准入/合规更重） |
| Issuing | Lithic / Marqeta | 发卡平台（更专注 issuing） | issuing 专业能力 | Phase 2 备选 |
| Stablecoin rails | Bridge（Stripe 旗下） | 稳定币基础设施方向 | rails 丰富 | future rails |
| Travel API | Duffel | 机票预订 API | 直接打通航旅支付 | 场景 API 可插件化 |
| Travel API | Amadeus for Developers | 航旅/旅行相关 API | 覆盖面广 | 作为备选供给 |
| Hotel API | Expedia Rapid API | 酒店等供给侧 API | 供给/覆盖面 | 作为备选供给 |

## 关键差异与空白点

1. **统一抽象层**：同一套 API/skills 覆盖 crypto transfer + fiat payment request + policy/approval。
2. **最少摩擦**：agent 只需要调用 1-2 个工具函数；复杂的风控/审批/provider 由平台处理。
3. **可插拔 rails**：钱包/转账/checkout/issuing 适配器可替换，避免绑定单一供应商。

