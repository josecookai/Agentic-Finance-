import { describe, expect, it } from "vitest";
import { createMemoryStore } from "../src/api/store/memoryStore.js";
import { createServer } from "../src/api/server.js";

describe("transfer approval flow", () => {
  it("creates pending transfer then approves to submit", async () => {
    process.env.API_KEY = "test_key";
    process.env.EVM_MNEMONIC = "test test test test test test test test test test test junk";
    delete process.env.BASE_RPC_URL; // force mock transfer provider

    const store = createMemoryStore();
    const app = createServer({ store });
    const headers = { authorization: "Bearer test_key" };

    const agentRes = await app.inject({ method: "POST", url: "/v1/agents", headers, payload: { owner: "o1" } });
    const { agent_id } = agentRes.json() as any;

    const walletRes = await app.inject({
      method: "POST",
      url: `/v1/agents/${agent_id}/wallets`,
      headers,
      payload: { chain: "base" }
    });
    const { wallet_id } = walletRes.json() as any;

    const xfrRes = await app.inject({
      method: "POST",
      url: "/v1/transfers",
      headers,
      payload: {
        agent_id,
        from_wallet_id: wallet_id,
        asset: "USDC",
        amount: "5",
        to_address: "0x000000000000000000000000000000000000dEaD"
      }
    });
    const xfr = xfrRes.json() as any;
    expect(xfr.status).toBe("pending_approval");

    const approveRes = await app.inject({
      method: "POST",
      url: `/v1/transfers/${xfr.transfer_id}/approve`,
      headers,
      payload: { decision: "approve", approver: "human@example.com" }
    });
    const approved = approveRes.json() as any;
    expect(approved.status).toBe("submitted");
    expect(typeof approved.tx_hash).toBe("string");

    await app.close();
  });
});

