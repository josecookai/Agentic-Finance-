import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { z } from "zod";
import { requireApiKey } from "../auth.js";
import { ApiError } from "../errors.js";
import { newId } from "../../shared/ids.js";
import type { Agent, PaymentRequest, Transfer, Wallet } from "../../shared/types.js";
import { evaluatePaymentPolicy, evaluateTransferPolicy } from "../policy.js";
import { MockWalletProvider } from "../providers/mockWalletProvider.js";
import { LocalEvmWalletProvider } from "../providers/localEvmWalletProvider.js";
import type { WalletProvider } from "../providers/walletProvider.js";
import { MockTransferProvider } from "../providers/mockTransferProvider.js";
import { EvmTransferProvider } from "../providers/evmTransferProvider.js";
import type { TransferProvider } from "../providers/transferProvider.js";
import { MockPaymentProcessor } from "../providers/mockPaymentProcessor.js";
import { StripePaymentProcessor } from "../providers/stripePaymentProcessor.js";
import type { PaymentProcessor } from "../providers/paymentProcessor.js";
import type { MemoryStore } from "../store/memoryStore.js";
import {
  ApprovePaymentRequestSchema,
  ApproveTransferSchema,
  CreateAgentSchema,
  CreatePaymentRequestSchema,
  CreateTransferSchema,
  CreateWalletSchema,
  UpdatePolicySchema
} from "./schemas.js";

type Options = FastifyPluginOptions & { deps: { store: MemoryStore } };

function nowIso(): string {
  return new Date().toISOString();
}

function parseBody<T extends z.ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  const res = schema.safeParse(body);
  if (!res.success) throw new ApiError("VALIDATION_ERROR", "Invalid request body.", 400, res.error.flatten());
  return res.data;
}

function selectWalletProvider(store: MemoryStore, chain: "base" | "sol"): WalletProvider {
  const prefer = process.env.WALLET_PROVIDER ?? "local-evm";
  if (chain === "sol") return new MockWalletProvider();
  if (prefer === "mock") return new MockWalletProvider();
  if (!process.env.EVM_MNEMONIC) return new MockWalletProvider();
  // local-evm is default for PoC
  return new LocalEvmWalletProvider(store);
}

function selectTransferProvider(): TransferProvider {
  if (process.env.BASE_RPC_URL) return new EvmTransferProvider();
  return new MockTransferProvider();
}

function selectPaymentProcessor(): PaymentProcessor {
  const key = process.env.STRIPE_SECRET_KEY;
  if (key) return new StripePaymentProcessor(key);
  return new MockPaymentProcessor();
}

export async function registerV1Routes(app: FastifyInstance, opts: Options) {
  const store = opts.deps.store;
  const transferProvider = selectTransferProvider();
  const paymentProcessor = selectPaymentProcessor();

  app.addHook("preHandler", async (req) => {
    requireApiKey(req);
  });

  app.post("/agents", async (req) => {
    const body = parseBody(CreateAgentSchema, req.body);
    const agent_id = newId("agt");

    const agent: Agent = {
      agent_id,
      owner: body.owner,
      name: body.name,
      status: "active",
      created_at: nowIso(),
      policy: {
        requires_human_approval: true,
        per_tx_limit_usd: 50,
        allowlist_to_addresses: [],
        allowlist_merchants: []
      }
    };
    store.agents.set(agent_id, agent);
    return { agent_id, status: agent.status };
  });

  app.get("/agents", async () => {
    return { agents: Array.from(store.agents.values()) };
  });

  app.get("/agents/:id", async (req) => {
    const id = (req.params as any).id as string;
    const agent = store.agents.get(id) as Agent | undefined;
    if (!agent) throw new ApiError("NOT_FOUND", "Agent not found.", 404);
    return agent;
  });

  app.patch("/agents/:id/policy", async (req) => {
    const id = (req.params as any).id as string;
    const agent = store.agents.get(id) as Agent | undefined;
    if (!agent) throw new ApiError("NOT_FOUND", "Agent not found.", 404);
    const body = parseBody(UpdatePolicySchema, req.body);
    agent.policy = {
      ...agent.policy,
      ...body
    };
    store.agents.set(id, agent);
    return { agent_id: agent.agent_id, policy: agent.policy };
  });

  app.post("/agents/:id/wallets", async (req) => {
    const agent_id = (req.params as any).id as string;
    const agent = store.agents.get(agent_id) as Agent | undefined;
    if (!agent) throw new ApiError("NOT_FOUND", "Agent not found.", 404);

    const body = parseBody(CreateWalletSchema, req.body);
    const wallet_id = newId("wlt");

    const walletProvider = selectWalletProvider(store, body.chain);
    const created = await walletProvider.createWallet({ agent_id, chain: body.chain });
    const wallet: Wallet = {
      wallet_id,
      agent_id,
      chain: body.chain,
      address: created.address,
      provider: created.provider,
      provider_ref: created.provider_ref,
      created_at: nowIso()
    };
    store.wallets.set(wallet_id, wallet);
    return wallet;
  });

  app.get("/agents/:id/wallets", async (req) => {
    const agent_id = (req.params as any).id as string;
    const agent = store.agents.get(agent_id) as Agent | undefined;
    if (!agent) throw new ApiError("NOT_FOUND", "Agent not found.", 404);
    const wallets = Array.from(store.wallets.values()).filter((w) => w.agent_id === agent_id);
    return { wallets };
  });

  app.get("/wallets/:id", async (req) => {
    const id = (req.params as any).id as string;
    const wallet = store.wallets.get(id) as Wallet | undefined;
    if (!wallet) throw new ApiError("NOT_FOUND", "Wallet not found.", 404);
    return wallet;
  });

  app.post("/transfers", async (req) => {
    const body = parseBody(CreateTransferSchema, req.body);
    const agent = store.agents.get(body.agent_id) as Agent | undefined;
    if (!agent) throw new ApiError("NOT_FOUND", "Agent not found.", 404);

    const wallet = store.wallets.get(body.from_wallet_id) as Wallet | undefined;
    if (!wallet || wallet.agent_id !== body.agent_id) {
      throw new ApiError("NOT_FOUND", "Wallet not found for agent.", 404);
    }

    const amountUsd = Number(body.amount); // PoC simplification: treat as USD
    const decision = evaluateTransferPolicy({
      policy: agent.policy,
      amountUsd,
      to_address: body.to_address
    });

    const transfer_id = newId("xfr");
    const createdAt = nowIso();
    const transfer: Transfer = {
      transfer_id,
      agent_id: body.agent_id,
      from_wallet_id: body.from_wallet_id,
      chain: wallet.chain,
      asset: body.asset,
      amount: body.amount,
      to_address: body.to_address,
      status: "pending_approval",
      created_at: createdAt,
      updated_at: createdAt
    };
    store.transfers.set(transfer_id, transfer);

    if (decision.type === "deny") {
      transfer.status = "rejected";
      transfer.updated_at = nowIso();
      transfer.approval = {
        approver: "policy",
        decision: "reject",
        reason: decision.reason,
        decided_at: nowIso()
      };
      return { transfer_id, status: transfer.status };
    }

    if (decision.type === "require_approval") {
      return { transfer_id, status: transfer.status };
    }

    const res = await transferProvider.submitTransfer({
      chain: transfer.chain,
      asset: transfer.asset,
      amount: transfer.amount,
      from_wallet_address: wallet.address,
      from_wallet_provider_ref: wallet.provider_ref,
      to_address: transfer.to_address
    });
    transfer.status = "submitted";
    transfer.tx_hash = res.tx_hash;
    transfer.updated_at = nowIso();
    return { transfer_id, status: transfer.status, tx_hash: transfer.tx_hash };
  });

  app.get("/transfers/:id", async (req) => {
    const id = (req.params as any).id as string;
    const transfer = store.transfers.get(id) as Transfer | undefined;
    if (!transfer) throw new ApiError("NOT_FOUND", "Transfer not found.", 404);
    return transfer;
  });

  app.get("/transfers", async (req) => {
    const q = (req.query ?? {}) as any;
    const status = typeof q.status === "string" ? q.status : undefined;
    const agent_id = typeof q.agent_id === "string" ? q.agent_id : undefined;
    const transfers = Array.from(store.transfers.values()).filter((t) => {
      if (status && t.status !== status) return false;
      if (agent_id && t.agent_id !== agent_id) return false;
      return true;
    });
    return { transfers };
  });

  app.post("/transfers/:id/approve", async (req) => {
    const id = (req.params as any).id as string;
    const transfer = store.transfers.get(id) as Transfer | undefined;
    if (!transfer) throw new ApiError("NOT_FOUND", "Transfer not found.", 404);
    if (transfer.status !== "pending_approval") {
      throw new ApiError("VALIDATION_ERROR", "Transfer is not pending approval.", 400);
    }

    const body = parseBody(ApproveTransferSchema, req.body);
    transfer.approval = {
      approver: body.approver,
      decision: body.decision,
      reason: body.reason,
      decided_at: nowIso()
    };

    if (body.decision === "reject") {
      transfer.status = "rejected";
      transfer.updated_at = nowIso();
      return { transfer_id: transfer.transfer_id, status: transfer.status };
    }

    const wallet = store.wallets.get(transfer.from_wallet_id) as Wallet | undefined;
    if (!wallet) throw new ApiError("NOT_FOUND", "Wallet not found.", 404);

    const res = await transferProvider.submitTransfer({
      chain: transfer.chain,
      asset: transfer.asset,
      amount: transfer.amount,
      from_wallet_address: wallet.address,
      from_wallet_provider_ref: wallet.provider_ref,
      to_address: transfer.to_address
    });

    transfer.status = "submitted";
    transfer.tx_hash = res.tx_hash;
    transfer.updated_at = nowIso();
    return { transfer_id: transfer.transfer_id, status: transfer.status, tx_hash: transfer.tx_hash };
  });

  app.post("/payment-requests", async (req) => {
    const body = parseBody(CreatePaymentRequestSchema, req.body);
    const agent = store.agents.get(body.agent_id) as Agent | undefined;
    if (!agent) throw new ApiError("NOT_FOUND", "Agent not found.", 404);

    const decision = evaluatePaymentPolicy({ policy: agent.policy, merchant: body.merchant, amountUsd: body.amount });

    const payment_request_id = newId("payreq");
    const createdAt = nowIso();
    const pr: PaymentRequest = {
      payment_request_id,
      agent_id: body.agent_id,
      merchant: body.merchant,
      amount: body.amount,
      currency: "USD",
      reason: body.reason,
      metadata: body.metadata,
      status: "pending_approval",
      created_at: createdAt,
      updated_at: createdAt
    };
    store.paymentRequests.set(payment_request_id, pr);

    if (decision.type === "deny") {
      pr.status = "rejected";
      pr.updated_at = nowIso();
      pr.approval = {
        approver: "policy",
        decision: "reject",
        reason: decision.reason,
        decided_at: nowIso()
      };
      return { payment_request_id, status: pr.status };
    }

    if (decision.type === "allow") {
      // PoC: still defaults to pending_approval unless policy explicitly allows auto.
      // To enable auto-approve, set requires_human_approval=false and keep within limits/allowlist.
      const checkout = await paymentProcessor.createCheckout({
        payment_request_id,
        merchant: pr.merchant,
        amount_usd: pr.amount,
        reason: pr.reason
      });
      pr.status = "approved";
      pr.checkout_url = checkout.checkout_url;
      pr.updated_at = nowIso();
      return { payment_request_id, status: pr.status, checkout_url: pr.checkout_url };
    }

    return { payment_request_id, status: pr.status };
  });

  app.get("/payment-requests", async (req) => {
    const q = (req.query ?? {}) as any;
    const status = typeof q.status === "string" ? q.status : undefined;
    const agent_id = typeof q.agent_id === "string" ? q.agent_id : undefined;
    const payment_requests = Array.from(store.paymentRequests.values()).filter((p) => {
      if (status && p.status !== status) return false;
      if (agent_id && p.agent_id !== agent_id) return false;
      return true;
    });
    return { payment_requests };
  });

  app.get("/payment-requests/:id", async (req) => {
    const id = (req.params as any).id as string;
    const pr = store.paymentRequests.get(id) as PaymentRequest | undefined;
    if (!pr) throw new ApiError("NOT_FOUND", "Payment request not found.", 404);
    return pr;
  });

  app.post("/payment-requests/:id/approve", async (req) => {
    const id = (req.params as any).id as string;
    const pr = store.paymentRequests.get(id) as PaymentRequest | undefined;
    if (!pr) throw new ApiError("NOT_FOUND", "Payment request not found.", 404);
    if (pr.status !== "pending_approval") {
      throw new ApiError("VALIDATION_ERROR", "Payment request is not pending approval.", 400);
    }

    const body = parseBody(ApprovePaymentRequestSchema, req.body);
    pr.approval = { approver: body.approver, decision: body.decision, reason: body.reason, decided_at: nowIso() };

    if (body.decision === "reject") {
      pr.status = "rejected";
      pr.updated_at = nowIso();
      return { payment_request_id: pr.payment_request_id, status: pr.status };
    }

    const checkout = await paymentProcessor.createCheckout({
      payment_request_id: pr.payment_request_id,
      merchant: pr.merchant,
      amount_usd: pr.amount,
      reason: pr.reason
    });
    pr.status = "approved";
    pr.checkout_url = checkout.checkout_url;
    pr.updated_at = nowIso();
    return { payment_request_id: pr.payment_request_id, status: pr.status, checkout_url: pr.checkout_url };
  });

  app.post("/webhooks/:provider", async (req) => {
    const provider = (req.params as any).provider as string;
    app.log.info({ provider, body: req.body }, "webhook received (stub)");
    return { ok: true };
  });
}
