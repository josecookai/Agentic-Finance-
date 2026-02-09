import type { Chain, Wallet } from "../../shared/types.js";

export type CreateWalletResult = Pick<Wallet, "address" | "provider" | "provider_ref">;

export interface WalletProvider {
  createWallet(args: { agent_id: string; chain: Chain }): Promise<CreateWalletResult>;
}

