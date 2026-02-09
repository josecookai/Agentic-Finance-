import type { Agent, PaymentRequest, Transfer, Wallet } from "../../shared/types.js";

export type MemoryStore = {
  agents: Map<string, Agent>;
  wallets: Map<string, Wallet>;
  transfers: Map<string, Transfer>;
  paymentRequests: Map<string, PaymentRequest>;
  agentEvmDerivationIndex: Map<string, number>;
};

export function createMemoryStore(): MemoryStore {
  return {
    agents: new Map(),
    wallets: new Map(),
    transfers: new Map(),
    paymentRequests: new Map(),
    agentEvmDerivationIndex: new Map()
  };
}

