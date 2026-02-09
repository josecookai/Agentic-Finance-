import { describe, expect, it } from "vitest";
import { evaluatePaymentPolicy, evaluateTransferPolicy } from "../src/api/policy.js";

describe("policy", () => {
  it("denies transfer when allowlist is set and destination not in allowlist", () => {
    const decision = evaluateTransferPolicy({
      policy: {
        requires_human_approval: false,
        per_tx_limit_usd: 100,
        allowlist_to_addresses: ["0xabc"],
        allowlist_merchants: []
      },
      amountUsd: 5,
      to_address: "0xdef"
    });
    expect(decision.type).toBe("deny");
  });

  it("requires approval when policy requires human approval", () => {
    const decision = evaluatePaymentPolicy({
      policy: {
        requires_human_approval: true,
        per_tx_limit_usd: 100,
        allowlist_to_addresses: [],
        allowlist_merchants: []
      },
      merchant: "openrouter",
      amountUsd: 25
    });
    expect(decision.type).toBe("require_approval");
  });

  it("allows when within limits and no approval required", () => {
    const decision = evaluateTransferPolicy({
      policy: {
        requires_human_approval: false,
        per_tx_limit_usd: 100,
        allowlist_to_addresses: [],
        allowlist_merchants: []
      },
      amountUsd: 25,
      to_address: "0xdead"
    });
    expect(decision.type).toBe("allow");
  });
});

