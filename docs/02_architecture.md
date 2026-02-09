# 02 — Architecture

## 组件

- **API service**：对外提供 `/v1/*` endpoints（agent/SDK 调用）
- **Auth**：Bearer API key（PoC）
- **Store**：最小存储（PoC 内存；可替换 SQLite/Postgres）
- **Policy engine**：allowlist + limits + requires_human_approval
- **Approval**：审批记录与状态机推进（PoC 用 API + GUI；Phase 2 可接 RBAC/审计）
- **Provider adapters**
  - Wallet provider（Privy / local-dev / mock）
  - Transfer provider（EVM/Base / mock；Solana mock）
  - Payment processor（Stripe checkout/link / mock）
- **Webhooks**（stub）：用于接收 provider 回调与更新状态

## GUI（PoC）

- `apps/web`：极简 onboarding + approvals，用于“human-in-the-loop”批准与把 tools schema 给 agent 开发者导入。

## Sequence: send_usdc

```mermaid
sequenceDiagram
  participant Agent as Agent (tool)
  participant API as Agentic Finance API
  participant Policy as Policy Engine
  participant Xfer as Transfer Provider

  Agent->>API: POST /v1/transfers (USDC, amount, to)
  API->>Policy: evaluate(policy, request)
  alt approval required
    API-->>Agent: 202 pending_approval (transfer_id)
  else auto
    API->>Xfer: submit transfer
    Xfer-->>API: tx_hash
    API-->>Agent: 200 submitted (tx_hash)
  end
```

## Sequence: request_payment

```mermaid
sequenceDiagram
  participant Agent as Agent (tool)
  participant API as Agentic Finance API
  participant Policy as Policy Engine
  participant Pay as Payment Processor
  participant Human as Approver

  Agent->>API: POST /v1/payment-requests
  API->>Policy: evaluate(policy, request)
  API-->>Agent: 202 pending_approval (payment_request_id)
  Human->>API: POST /v1/payment-requests/:id/approve
  API->>Pay: create checkout artifact
  Pay-->>API: checkout_url
  API-->>Human: approved + checkout_url
```
