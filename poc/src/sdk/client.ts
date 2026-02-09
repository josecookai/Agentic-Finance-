export type ClientOptions = {
  baseUrl: string;
  apiKey: string;
};

export class AgenticFinanceClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(opts: ClientOptions) {
    this.baseUrl = opts.baseUrl.replace(/\/+$/, "");
    this.apiKey = opts.apiKey;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.apiKey}`,
        ...(init?.headers ?? {})
      }
    });
    const json = await res.json();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(json)}`);
    return json as T;
  }

  createAgent(args: { owner: string; name?: string }) {
    return this.request<{ agent_id: string; status: string }>("/v1/agents", {
      method: "POST",
      body: JSON.stringify(args)
    });
  }

  getAgent(agent_id: string) {
    return this.request(`/v1/agents/${encodeURIComponent(agent_id)}`);
  }

  createWallet(agent_id: string, args: { chain: "base" | "sol" }) {
    return this.request(`/v1/agents/${encodeURIComponent(agent_id)}/wallets`, {
      method: "POST",
      body: JSON.stringify(args)
    });
  }

  getWallet(wallet_id: string) {
    return this.request(`/v1/wallets/${encodeURIComponent(wallet_id)}`);
  }

  createTransfer(args: {
    agent_id: string;
    from_wallet_id: string;
    asset: "ETH" | "USDC" | "SOL";
    amount: string;
    to_address: string;
  }) {
    return this.request("/v1/transfers", { method: "POST", body: JSON.stringify(args) });
  }

  getTransfer(transfer_id: string) {
    return this.request(`/v1/transfers/${encodeURIComponent(transfer_id)}`);
  }

  approveTransfer(transfer_id: string, args: { decision: "approve" | "reject"; approver: string; reason?: string }) {
    return this.request(`/v1/transfers/${encodeURIComponent(transfer_id)}/approve`, {
      method: "POST",
      body: JSON.stringify(args)
    });
  }

  createPaymentRequest(args: {
    agent_id: string;
    merchant: string;
    amount: number;
    currency?: "USD";
    reason?: string;
    metadata?: Record<string, unknown>;
  }) {
    return this.request("/v1/payment-requests", { method: "POST", body: JSON.stringify({ ...args, currency: "USD" }) });
  }

  getPaymentRequest(payment_request_id: string) {
    return this.request(`/v1/payment-requests/${encodeURIComponent(payment_request_id)}`);
  }

  approvePaymentRequest(
    payment_request_id: string,
    args: { decision: "approve" | "reject"; approver: string; reason?: string }
  ) {
    return this.request(`/v1/payment-requests/${encodeURIComponent(payment_request_id)}/approve`, {
      method: "POST",
      body: JSON.stringify(args)
    });
  }
}

