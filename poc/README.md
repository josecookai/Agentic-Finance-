# Agentic Finance PoC (API + SDK + examples)

## Run

```bash
cp .env.example .env
node -v
npm install
npm run dev:api
```

Default API address: `http://127.0.0.1:8787`

## Env

- `API_KEY` (required)
- `EVM_MNEMONIC` (optional; enables local-dev EVM wallets for Base)
- `BASE_RPC_URL` + `BASE_USDC_ADDRESS` (optional; enables real Base tx submission; otherwise uses mock)
- `STRIPE_SECRET_KEY` (optional; enables Stripe Checkout; otherwise returns mock checkout_url)
- CORS is enabled in the PoC API so the GUI (`apps/web`) can call it from another port.

## Tools / skills

See `../skills/payments/tools.json` for a generic tool schema that can be imported into your agent framework.

## GUI

There’s a minimal onboarding + approvals GUI in `../apps/web`.
