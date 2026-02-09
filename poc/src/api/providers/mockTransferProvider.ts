import type { SubmitTransferArgs, SubmitTransferResult, TransferProvider } from "./transferProvider.js";

function fakeTxHash(): string {
  const alphabet = "0123456789abcdef";
  let out = "0x";
  for (let i = 0; i < 64; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export class MockTransferProvider implements TransferProvider {
  async submitTransfer(_args: SubmitTransferArgs): Promise<SubmitTransferResult> {
    return { tx_hash: fakeTxHash() };
  }
}

