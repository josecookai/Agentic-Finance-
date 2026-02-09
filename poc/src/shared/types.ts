export type Chain = "base" | "sol";
export type Asset = "ETH" | "USDC" | "SOL";

export type ApprovalDecision = "approve" | "reject";

export type AgentStatus = "active" | "disabled";

export type Agent = {
  agent_id: string;
  owner: string;
  name?: string;
  status: AgentStatus;
  created_at: string;
  policy: Policy;
};

export type Policy = {
  requires_human_approval: boolean;
  per_tx_limit_usd: number;
  allowlist_to_addresses: string[];
  allowlist_merchants: string[];
};

export type Wallet = {
  wallet_id: string;
  agent_id: string;
  chain: Chain;
  address: string;
  provider: "local-evm" | "mock" | "privy";
  provider_ref?: string;
  created_at: string;
};

export type TransferStatus =
  | "pending_approval"
  | "rejected"
  | "submitted"
  | "confirmed"
  | "failed";

export type Transfer = {
  transfer_id: string;
  agent_id: string;
  from_wallet_id: string;
  chain: Chain;
  asset: Asset;
  amount: string;
  to_address: string;
  status: TransferStatus;
  tx_hash?: string;
  created_at: string;
  updated_at: string;
  approval?: Approval;
};

export type PaymentRequestStatus =
  | "pending_approval"
  | "rejected"
  | "approved"
  | "fulfilled"
  | "failed";

export type PaymentRequest = {
  payment_request_id: string;
  agent_id: string;
  merchant: string;
  amount: number;
  currency: "USD";
  reason?: string;
  metadata?: Record<string, unknown>;
  status: PaymentRequestStatus;
  checkout_url?: string;
  created_at: string;
  updated_at: string;
  approval?: Approval;
};

export type Approval = {
  approver: string;
  decision: ApprovalDecision;
  reason?: string;
  decided_at: string;
};

