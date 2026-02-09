# Agentic Finance (PoC)

让每个 AI agent 以最简单的方式获得“可付费 / 可收款”能力：**Crypto 钱包 + 付款请求(可审批)**，并为后续接入 **virtual card issuing** 预留抽象层。

## What’s in this repo

- `docs/`：产品 brief、竞品格局、架构、API 规范、安全/合规要点
- `poc/`：可运行的 TypeScript/Node PoC（API + SDK + examples + tests）
- `apps/web/`：GUI（onboarding + approvals）+ landing/docs 页面（极简风格）
- `skills/payments/`：给 agent 导入的通用 tools schema

## Quick start (PoC)

### 1) Install

Prereq: Node 18+.

```bash
cd poc
npm install
```

### 2) Configure env

```bash
cp .env.example .env
```

Then edit `poc/.env`:

- `API_KEY`：调用 PoC API 的 bearer key
- `EVM_MNEMONIC`：仅用于本地 PoC 生成 EVM 钱包（**不要用于生产**）
- `BASE_RPC_URL`：Base RPC（要发真实链上交易才需要）
- `BASE_USDC_ADDRESS`：Base 上 USDC 合约地址（要发 USDC 才需要）

### 3) Run API

```bash
npm run dev:api
```

### 4) Run examples

```bash
npm run example:agent
npm run example:send-usdc
npm run example:payment
```

### 5) Run tests

```bash
npm test
```

## Run the GUI

```bash
cd apps/web
npm install
npm run dev
```

Then open:

- Landing: `http://localhost:3000`
- Dashboard: `http://localhost:3000/app`

## Notes

- 这是 PoC：默认提供 mock providers；如果你配置了 `BASE_RPC_URL` 等，将尝试发送真实链上交易（EVM/Base）。
- Solana/USDC(SPL) 在 PoC 中仅保留接口与 mock 实现；可在 Phase 2 补齐真实转账。
