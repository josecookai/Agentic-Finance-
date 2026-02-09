import type { Chain } from "../../shared/types.js";
import type { CreateWalletResult, WalletProvider } from "./walletProvider.js";

function randomHex(bytes: number): string {
  const alphabet = "0123456789abcdef";
  let out = "0x";
  for (let i = 0; i < bytes * 2; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export class MockWalletProvider implements WalletProvider {
  async createWallet(args: { agent_id: string; chain: Chain }): Promise<CreateWalletResult> {
    if (args.chain === "base") return { address: randomHex(20), provider: "mock" };
    return { address: `So1${randomHex(16).slice(2)}`, provider: "mock" };
  }
}

