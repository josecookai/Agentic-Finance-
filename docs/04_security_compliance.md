# 04 — Security & compliance notes (PoC)

## Wallet custody

PoC 默认提供两种钱包方式：

- **local-dev（EVM）**：用 `EVM_MNEMONIC` 在本地派生地址并签名交易（仅用于开发/演示，禁止生产）。
- **provider（future）**：对接托管/MPC（如 Privy/Circle）并在 provider 侧管理密钥。

## 最小安全措施（PoC）

- Bearer API key 保护所有写接口
- 审计日志（PoC：stdout 结构化日志；Phase 2：落库/外部日志）
- Policy 引擎默认开启 `requires_human_approval`（避免 agent 直接出金）
- allowlist / per-tx limit（默认拒绝不在 allowlist 的地址，或要求审批）

## Phase 2：Issuing（虚拟卡）准入与合规要点

- Issuing 通常需要：
  - KYC/KYB、受益所有人信息
  - 风控、额度、交易监控与拒付处理
  - 合规条款、隐私与数据治理（PCI 相关）
- PoC 抽象 `PaymentProcessor`，后续可实现：
  - `StripeIssuingProcessor`
  - `LithicProcessor`
  - `MarqetaProcessor`

