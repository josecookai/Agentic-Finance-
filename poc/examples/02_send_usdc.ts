import "dotenv/config";
import { AgenticFinanceClient, send_usdc } from "../src/sdk/index.js";

const to = process.env.DEMO_TO_ADDRESS ?? "0x000000000000000000000000000000000000dEaD";

const client = new AgenticFinanceClient({
  baseUrl: process.env.BASE_URL ?? "http://127.0.0.1:8787",
  apiKey: process.env.API_KEY ?? ""
});

const agent = await client.createAgent({ owner: "demo-owner", name: "tip-agent" });
const wallet = await client.createWallet(agent.agent_id, { chain: "base" });

const transfer = await send_usdc({
  client,
  agent_id: agent.agent_id,
  from_wallet_id: (wallet as any).wallet_id,
  chain: "base",
  to,
  amount: "5"
});

console.log("transfer:", transfer);
if ((transfer as any).status === "pending_approval") {
  const approved = await client.approveTransfer((transfer as any).transfer_id, {
    decision: "approve",
    approver: "human@example.com"
  });
  console.log("transfer approved:", approved);
}

