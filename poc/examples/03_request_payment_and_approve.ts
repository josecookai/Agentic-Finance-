import "dotenv/config";
import { AgenticFinanceClient, approve_payment, request_payment } from "../src/sdk/index.js";

const client = new AgenticFinanceClient({
  baseUrl: process.env.BASE_URL ?? "http://127.0.0.1:8787",
  apiKey: process.env.API_KEY ?? ""
});

const agent = await client.createAgent({ owner: "demo-owner", name: "openrouter-agent" });

const pr = await request_payment({
  client,
  agent_id: agent.agent_id,
  merchant: "openrouter",
  amount: 25,
  reason: "Top up tokens"
});
console.log("payment_request:", pr);

if ((pr as any).status === "pending_approval") {
  const approved = await approve_payment({
    client,
    payment_request_id: (pr as any).payment_request_id,
    decision: "approve",
    approver: "human@example.com"
  });
  console.log("approved:", approved);
}

