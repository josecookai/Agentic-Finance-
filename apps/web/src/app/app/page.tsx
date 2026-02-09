"use client";

import { useMemo, useState } from "react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApi } from "@/lib/useApi";

export default function OnboardingPage() {
  const api = useApi();
  const [owner, setOwner] = useState("demo-owner");
  const [name, setName] = useState("travel-agent");
  const [chain, setChain] = useState<"base" | "sol">("base");
  const [agentId, setAgentId] = useState<string>("");
  const [walletId, setWalletId] = useState<string>("");
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [to, setTo] = useState("0x000000000000000000000000000000000000dEaD");
  const [amount, setAmount] = useState("5");
  const [merchant, setMerchant] = useState("openrouter");
  const [usd, setUsd] = useState(25);
  const [lastResult, setLastResult] = useState<string>("");

  const canCall = useMemo(() => Boolean(api.baseUrl && api.apiKey), [api.baseUrl, api.apiKey]);

  return (
    <Container className="py-10">
      <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight">Onboarding</h1>
        <p className="mt-2 text-sm text-muted">
          Connect the dashboard to your running PoC API, then create an agent, create a wallet, and try a transfer or
          payment request.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Step 0 — Connect API">
          <div className="grid gap-3">
            <div>
              <Label>API Base URL</Label>
              <Input value={api.baseUrl} onChange={(e) => api.setBaseUrl(e.target.value)} placeholder="http://127.0.0.1:8787" />
            </div>
            <div>
              <Label>API Key</Label>
              <Input value={api.apiKey} onChange={(e) => api.setApiKey(e.target.value)} placeholder="dev_api_key_change_me" />
            </div>
            <div className="pt-2">
              <Button
                variant="secondary"
                onClick={async () => {
                  try {
                    const res = await api.get("/healthz", false);
                    setLastResult(JSON.stringify(res, null, 2));
                  } catch (e: any) {
                    setLastResult(String(e?.message ?? e));
                  }
                }}
              >
                Test connection
              </Button>
              {!canCall && <div className="mt-2 text-xs text-muted">Set URL + key to enable calls.</div>}
            </div>
          </div>
        </Card>

        <Card title="Step 1 — Create agent">
          <div className="grid gap-3">
            <div>
              <Label>Owner</Label>
              <Input value={owner} onChange={(e) => setOwner(e.target.value)} />
            </div>
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="pt-2 flex items-center gap-3">
              <Button
                disabled={!canCall}
                onClick={async () => {
                  const res = await api.post("/v1/agents", { owner, name });
                  setAgentId(res.agent_id);
                  setLastResult(JSON.stringify(res, null, 2));
                }}
              >
                Create agent
              </Button>
              <div className="text-xs text-muted">agent_id: {agentId || "—"}</div>
            </div>
          </div>
        </Card>

        <Card title="Step 2 — Create wallet">
          <div className="grid gap-3">
            <div>
              <Label>Chain</Label>
              <div className="mt-2 flex gap-2">
                <Button variant={chain === "base" ? "primary" : "secondary"} onClick={() => setChain("base")}>
                  Base
                </Button>
                <Button variant={chain === "sol" ? "primary" : "secondary"} onClick={() => setChain("sol")}>
                  Sol (mock)
                </Button>
              </div>
            </div>
            <div className="pt-2 flex items-center gap-3">
              <Button
                disabled={!canCall || !agentId}
                onClick={async () => {
                  const res = await api.post(`/v1/agents/${encodeURIComponent(agentId)}/wallets`, { chain });
                  setWalletId(res.wallet_id);
                  setWalletAddress(res.address);
                  setLastResult(JSON.stringify(res, null, 2));
                }}
              >
                Create wallet
              </Button>
              <div className="text-xs text-muted">wallet: {walletId ? `${walletId} • ${walletAddress}` : "—"}</div>
            </div>
          </div>
        </Card>

        <Card title="Step 3 — Try spend (approval-first)">
          <div className="grid gap-6">
            <div className="grid gap-3">
              <div className="text-sm font-medium">A) Send USDC</div>
              <div>
                <Label>To address</Label>
                <Input value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
              <div>
                <Label>Amount</Label>
                <Input value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <Button
                disabled={!canCall || !agentId || !walletId}
                onClick={async () => {
                  const res = await api.post("/v1/transfers", {
                    agent_id: agentId,
                    from_wallet_id: walletId,
                    asset: "USDC",
                    amount,
                    to_address: to
                  });
                  setLastResult(JSON.stringify(res, null, 2));
                }}
              >
                Create transfer
              </Button>
            </div>

            <div className="grid gap-3">
              <div className="text-sm font-medium">B) Request payment</div>
              <div>
                <Label>Merchant</Label>
                <Input value={merchant} onChange={(e) => setMerchant(e.target.value)} />
              </div>
              <div>
                <Label>USD</Label>
                <Input value={String(usd)} onChange={(e) => setUsd(Number(e.target.value || 0))} />
              </div>
              <Button
                disabled={!canCall || !agentId}
                onClick={async () => {
                  const res = await api.post("/v1/payment-requests", {
                    agent_id: agentId,
                    merchant,
                    amount: usd,
                    currency: "USD",
                    reason: "PoC payment request"
                  });
                  setLastResult(JSON.stringify(res, null, 2));
                }}
              >
                Create payment request
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-8 rounded-2xl border bg-card p-6">
        <div className="text-sm font-medium">Last response</div>
        <pre className="mt-3 overflow-auto rounded-xl border bg-bg p-4 text-xs leading-relaxed">{lastResult || "—"}</pre>
      </div>
    </Container>
  );
}

