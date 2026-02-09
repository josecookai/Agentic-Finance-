import "dotenv/config";
import { AgenticFinanceClient } from "../src/sdk/index.js";

const client = new AgenticFinanceClient({
  baseUrl: process.env.BASE_URL ?? "http://127.0.0.1:8787",
  apiKey: process.env.API_KEY ?? ""
});

const agent = await client.createAgent({ owner: "demo-owner", name: "travel-agent" });
console.log("agent:", agent);

const wallet = await client.createWallet(agent.agent_id, { chain: "base" });
console.log("wallet:", wallet);

