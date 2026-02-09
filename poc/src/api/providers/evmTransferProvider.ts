import { createPublicClient, createWalletClient, http, parseUnits } from "viem";
import { base } from "viem/chains";
import { mnemonicToAccount } from "viem/accounts";
import type { SubmitTransferArgs, SubmitTransferResult, TransferProvider } from "./transferProvider.js";

const erc20Abi = [
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "value", type: "uint256" }
    ],
    outputs: [{ name: "", type: "bool" }]
  }
] as const;

export class EvmTransferProvider implements TransferProvider {
  async submitTransfer(args: SubmitTransferArgs): Promise<SubmitTransferResult> {
    if (args.chain !== "base") {
      throw new Error("EvmTransferProvider only supports Base in PoC.");
    }

    const rpcUrl = process.env.BASE_RPC_URL;
    if (!rpcUrl) {
      throw new Error("BASE_RPC_URL not configured.");
    }

    const mnemonic = process.env.EVM_MNEMONIC;
    if (!mnemonic) {
      throw new Error("EVM_MNEMONIC not configured.");
    }

    const index =
      typeof args.from_wallet_provider_ref === "string" && args.from_wallet_provider_ref.startsWith("idx:")
        ? Number(args.from_wallet_provider_ref.slice("idx:".length))
        : 0;
    if (!Number.isFinite(index) || index < 0) {
      throw new Error("Invalid from_wallet_provider_ref.");
    }

    // PoC NOTE: derives the signing account from mnemonic by index.
    // Production should use a custody provider (Privy/Circle) and never expose mnemonic.
    const account = mnemonicToAccount(mnemonic, { accountIndex: index });

    const publicClient = createPublicClient({ chain: base, transport: http(rpcUrl) });
    const walletClient = createWalletClient({ chain: base, transport: http(rpcUrl), account });

    if (args.asset === "ETH") {
      const hash = await walletClient.sendTransaction({
        to: args.to_address as `0x${string}`,
        value: parseUnits(args.amount, 18)
      });
      return { tx_hash: hash };
    }

    if (args.asset === "USDC") {
      const usdc = process.env.BASE_USDC_ADDRESS;
      if (!usdc) throw new Error("BASE_USDC_ADDRESS not configured.");
      const decimals = 6n; // USDC
      const hash = await walletClient.writeContract({
        address: usdc as `0x${string}`,
        abi: erc20Abi,
        functionName: "transfer",
        args: [args.to_address as `0x${string}`, parseUnits(args.amount, Number(decimals))]
      });
      // Ensure tx accepted by node (best effort)
      await publicClient.getTransaction({ hash });
      return { tx_hash: hash };
    }

    throw new Error(`Unsupported asset for EVM/Base: ${args.asset}`);
  }
}
