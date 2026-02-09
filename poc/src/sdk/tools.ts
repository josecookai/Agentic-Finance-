import { AgenticFinanceClient } from "./client.js";

export async function send_usdc(args: {
  client: AgenticFinanceClient;
  agent_id: string;
  from_wallet_id: string;
  chain: "base" | "sol";
  to: string;
  amount: string;
}) {
  // chain is kept for tool UX; server derives chain from wallet
  return args.client.createTransfer({
    agent_id: args.agent_id,
    from_wallet_id: args.from_wallet_id,
    asset: args.chain === "sol" ? "USDC" : "USDC",
    amount: args.amount,
    to_address: args.to
  });
}

export async function request_payment(args: {
  client: AgenticFinanceClient;
  agent_id: string;
  merchant: string;
  amount: number;
  currency?: "USD";
  reason?: string;
  metadata?: Record<string, unknown>;
}) {
  return args.client.createPaymentRequest({
    agent_id: args.agent_id,
    merchant: args.merchant,
    amount: args.amount,
    currency: "USD",
    reason: args.reason,
    metadata: args.metadata
  });
}

export async function approve_payment(args: {
  client: AgenticFinanceClient;
  payment_request_id: string;
  decision: "approve" | "reject";
  approver: string;
  reason?: string;
}) {
  return args.client.approvePaymentRequest(args.payment_request_id, {
    decision: args.decision,
    approver: args.approver,
    reason: args.reason
  });
}

