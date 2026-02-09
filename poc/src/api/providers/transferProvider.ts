import type { Asset, Chain } from "../../shared/types.js";

export type SubmitTransferArgs = {
  chain: Chain;
  asset: Asset;
  amount: string;
  from_wallet_address: string;
  from_wallet_provider_ref?: string;
  to_address: string;
};

export type SubmitTransferResult = { tx_hash: string };

export interface TransferProvider {
  submitTransfer(args: SubmitTransferArgs): Promise<SubmitTransferResult>;
}
