import { mnemonicToAccount } from "viem/accounts";
import type { Chain } from "../../shared/types.js";
import type { MemoryStore } from "../store/memoryStore.js";
import type { CreateWalletResult, WalletProvider } from "./walletProvider.js";

export class LocalEvmWalletProvider implements WalletProvider {
  private readonly store: MemoryStore;

  constructor(store: MemoryStore) {
    this.store = store;
  }

  async createWallet(args: { agent_id: string; chain: Chain }): Promise<CreateWalletResult> {
    if (args.chain !== "base") {
      throw new Error("LocalEvmWalletProvider only supports EVM chains in PoC.");
    }

    const mnemonic = process.env.EVM_MNEMONIC;
    if (!mnemonic) {
      throw new Error("EVM_MNEMONIC not configured.");
    }

    const existingIndex = this.store.agentEvmDerivationIndex.get(args.agent_id);
    const index = existingIndex ?? this.store.agentEvmDerivationIndex.size;
    this.store.agentEvmDerivationIndex.set(args.agent_id, index);

    const account = mnemonicToAccount(mnemonic, { accountIndex: index });
    return { address: account.address, provider: "local-evm", provider_ref: `idx:${index}` };
  }
}
