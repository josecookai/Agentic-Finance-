import { z } from "zod";

export const ChainSchema = z.enum(["base", "sol"]);
export const AssetSchema = z.enum(["ETH", "USDC", "SOL"]);

export const CreateAgentSchema = z.object({
  owner: z.string().min(1),
  name: z.string().min(1).optional()
});

export const CreateWalletSchema = z.object({
  chain: ChainSchema
});

export const UpdatePolicySchema = z.object({
  requires_human_approval: z.boolean().optional(),
  per_tx_limit_usd: z.number().positive().optional(),
  allowlist_to_addresses: z.array(z.string().min(4)).optional(),
  allowlist_merchants: z.array(z.string().min(1)).optional()
});

export const CreateTransferSchema = z.object({
  agent_id: z.string().min(1),
  from_wallet_id: z.string().min(1),
  asset: AssetSchema,
  amount: z.string().min(1),
  to_address: z.string().min(4)
});

export const ApproveTransferSchema = z.object({
  decision: z.enum(["approve", "reject"]),
  approver: z.string().min(1),
  reason: z.string().optional()
});

export const CreatePaymentRequestSchema = z.object({
  agent_id: z.string().min(1),
  merchant: z.string().min(1),
  amount: z.number().positive(),
  currency: z.literal("USD").default("USD"),
  reason: z.string().optional(),
  metadata: z.record(z.unknown()).optional()
});

export const ApprovePaymentRequestSchema = z.object({
  decision: z.enum(["approve", "reject"]),
  approver: z.string().min(1),
  reason: z.string().optional()
});
