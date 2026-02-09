import { describe, expect, it } from "vitest";
import { createMemoryStore } from "../src/api/store/memoryStore.js";
import { createServer } from "../src/api/server.js";

describe("payment request flow", () => {
  it("creates pending payment request then approves to get checkout_url", async () => {
    process.env.API_KEY = "test_key";
    process.env.EVM_MNEMONIC = "test test test test test test test test test test test junk";

    const store = createMemoryStore();
    const app = createServer({ store });

    const agentRes = await app.inject({
      method: "POST",
      url: "/v1/agents",
      headers: { authorization: "Bearer test_key" },
      payload: { owner: "o1", name: "n1" }
    });
    expect(agentRes.statusCode).toBe(200);
    const { agent_id } = agentRes.json() as any;

    const prRes = await app.inject({
      method: "POST",
      url: "/v1/payment-requests",
      headers: { authorization: "Bearer test_key" },
      payload: { agent_id, merchant: "openrouter", amount: 25, currency: "USD", reason: "topup" }
    });
    expect(prRes.statusCode).toBe(200);
    const pr = prRes.json() as any;
    expect(pr.status).toBe("pending_approval");

    const approveRes = await app.inject({
      method: "POST",
      url: `/v1/payment-requests/${pr.payment_request_id}/approve`,
      headers: { authorization: "Bearer test_key" },
      payload: { decision: "approve", approver: "human@example.com" }
    });
    expect(approveRes.statusCode).toBe(200);
    const approved = approveRes.json() as any;
    expect(approved.status).toBe("approved");
    expect(typeof approved.checkout_url).toBe("string");

    await app.close();
  });
});

