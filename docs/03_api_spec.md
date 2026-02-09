# 03 — API spec (PoC)

## Auth

`Authorization: Bearer <API_KEY>`

## Error shape

```json
{
  "error": {
    "code": "APPROVAL_REQUIRED",
    "message": "Human approval required.",
    "details": {}
  }
}
```

Common codes:

- `UNAUTHORIZED`
- `NOT_FOUND`
- `VALIDATION_ERROR`
- `POLICY_DENIED`
- `APPROVAL_REQUIRED`
- `PROVIDER_ERROR`

## Endpoints

### POST /v1/agents

Request:

```json
{ "owner": "org_or_user", "name": "travel-agent" }
```

Response:

```json
{ "agent_id": "agt_...", "status": "active" }
```

### POST /v1/agents/:id/wallets

Request:

```json
{ "chain": "base" }
```

Response:

```json
{ "wallet_id": "wlt_...", "chain": "base", "address": "0x..." }
```

### POST /v1/transfers

Request:

```json
{
  "agent_id": "agt_...",
  "from_wallet_id": "wlt_...",
  "asset": "USDC",
  "amount": "5",
  "to_address": "0x..."
}
```

Response (approval required):

```json
{ "transfer_id": "xfr_...", "status": "pending_approval" }
```

Response (submitted):

```json
{ "transfer_id": "xfr_...", "status": "submitted", "tx_hash": "0x..." }
```

### POST /v1/transfers/:id/approve (PoC extension)

Approve/reject a pending transfer.

### POST /v1/payment-requests

Request:

```json
{
  "agent_id": "agt_...",
  "merchant": "openrouter",
  "amount": 25,
  "currency": "USD",
  "reason": "Top up tokens"
}
```

Response:

```json
{ "payment_request_id": "payreq_...", "status": "pending_approval" }
```

### POST /v1/payment-requests/:id/approve

Request:

```json
{ "decision": "approve", "approver": "human@example.com" }
```

Response:

```json
{
  "payment_request_id": "payreq_...",
  "status": "approved",
  "checkout_url": "https://..."
}
```

### GET /v1/agents/:id
### GET /v1/agents

List all agents (PoC in-memory store).

### PATCH /v1/agents/:id/policy (PoC convenience)

Update minimal policy fields for demos (limits, allowlists, approval requirement).

### GET /v1/wallets/:id
### GET /v1/agents/:id/wallets

List wallets for an agent.

### GET /v1/transfers/:id
### GET /v1/transfers?status=&agent_id=

List transfers (supports simple filtering).

### GET /v1/payment-requests/:id
### GET /v1/payment-requests?status=&agent_id=

List payment requests (supports simple filtering).

### POST /v1/webhooks/* (stub)
