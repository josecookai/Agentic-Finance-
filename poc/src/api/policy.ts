import type { Policy } from "../shared/types.js";

export type TransferPolicyDecision =
  | { type: "deny"; reason: string }
  | { type: "require_approval"; reason: string }
  | { type: "allow" };

export type PaymentPolicyDecision =
  | { type: "deny"; reason: string }
  | { type: "require_approval"; reason: string }
  | { type: "allow" };

export function evaluateTransferPolicy(args: {
  policy: Policy;
  amountUsd: number;
  to_address: string;
}): TransferPolicyDecision {
  const { policy, amountUsd, to_address } = args;

  const normalizedTo = to_address.toLowerCase();
  const allowlisted = policy.allowlist_to_addresses.map((a) => a.toLowerCase()).includes(normalizedTo);

  if (!allowlisted && policy.allowlist_to_addresses.length > 0) {
    return { type: "deny", reason: "Destination address not in allowlist." };
  }

  if (policy.requires_human_approval) {
    return { type: "require_approval", reason: "Policy requires human approval." };
  }

  if (amountUsd > policy.per_tx_limit_usd) {
    return { type: "require_approval", reason: "Amount exceeds per-tx limit." };
  }

  return { type: "allow" };
}

export function evaluatePaymentPolicy(args: {
  policy: Policy;
  merchant: string;
  amountUsd: number;
}): PaymentPolicyDecision {
  const { policy, merchant, amountUsd } = args;

  if (
    policy.allowlist_merchants.length > 0 &&
    !policy.allowlist_merchants.map((m) => m.toLowerCase()).includes(merchant.toLowerCase())
  ) {
    return { type: "deny", reason: "Merchant not in allowlist." };
  }

  if (policy.requires_human_approval) {
    return { type: "require_approval", reason: "Policy requires human approval." };
  }

  if (amountUsd > policy.per_tx_limit_usd) {
    return { type: "require_approval", reason: "Amount exceeds per-tx limit." };
  }

  return { type: "allow" };
}

