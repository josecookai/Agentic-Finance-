"use client";

import { useEffect, useMemo, useState } from "react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/useApi";

type Transfer = {
  transfer_id: string;
  agent_id: string;
  asset: string;
  amount: string;
  to_address: string;
  status: string;
  tx_hash?: string;
};

type PaymentRequest = {
  payment_request_id: string;
  agent_id: string;
  merchant: string;
  amount: number;
  currency: string;
  status: string;
  checkout_url?: string;
};

export default function ApprovalsPage() {
  const api = useApi();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [prs, setPrs] = useState<PaymentRequest[]>([]);
  const [log, setLog] = useState<string>("");

  const canCall = useMemo(() => Boolean(api.baseUrl && api.apiKey), [api.baseUrl, api.apiKey]);

  async function refresh() {
    const t = await api.get("/v1/transfers?status=pending_approval");
    const p = await api.get("/v1/payment-requests?status=pending_approval");
    setTransfers(t.transfers ?? []);
    setPrs(p.payment_requests ?? []);
  }

  useEffect(() => {
    if (!canCall) return;
    refresh().catch((e) => setLog(String(e?.message ?? e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canCall]);

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Approvals</h1>
          <p className="mt-2 text-sm text-muted">Review pending outflows and approve/reject.</p>
        </div>
        <Button variant="secondary" disabled={!canCall} onClick={() => refresh().catch((e) => setLog(String(e?.message ?? e)))}>
          Refresh
        </Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title={`Pending transfers (${transfers.length})`}>
          <div className="grid gap-3">
            {transfers.length === 0 && <div className="text-sm text-muted">No pending transfers.</div>}
            {transfers.map((t) => (
              <div key={t.transfer_id} className="rounded-xl border bg-bg p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-medium">{t.asset} {t.amount}</div>
                  <div className="text-xs text-muted">{t.transfer_id}</div>
                </div>
                <div className="mt-2 text-xs text-muted break-all">to: {t.to_address}</div>
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={async () => {
                      const res = await api.post(`/v1/transfers/${encodeURIComponent(t.transfer_id)}/approve`, {
                        decision: "approve",
                        approver: "human@dashboard"
                      });
                      setLog(JSON.stringify(res, null, 2));
                      await refresh();
                    }}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      const res = await api.post(`/v1/transfers/${encodeURIComponent(t.transfer_id)}/approve`, {
                        decision: "reject",
                        approver: "human@dashboard",
                        reason: "rejected in dashboard"
                      });
                      setLog(JSON.stringify(res, null, 2));
                      await refresh();
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title={`Pending payment requests (${prs.length})`}>
          <div className="grid gap-3">
            {prs.length === 0 && <div className="text-sm text-muted">No pending payment requests.</div>}
            {prs.map((p) => (
              <div key={p.payment_request_id} className="rounded-xl border bg-bg p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-medium">{p.merchant} • ${p.amount}</div>
                  <div className="text-xs text-muted">{p.payment_request_id}</div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={async () => {
                      const res = await api.post(`/v1/payment-requests/${encodeURIComponent(p.payment_request_id)}/approve`, {
                        decision: "approve",
                        approver: "human@dashboard"
                      });
                      setLog(JSON.stringify(res, null, 2));
                      await refresh();
                    }}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      const res = await api.post(`/v1/payment-requests/${encodeURIComponent(p.payment_request_id)}/approve`, {
                        decision: "reject",
                        approver: "human@dashboard",
                        reason: "rejected in dashboard"
                      });
                      setLog(JSON.stringify(res, null, 2));
                      await refresh();
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-8 rounded-2xl border bg-card p-6">
        <div className="text-sm font-medium">Log</div>
        <pre className="mt-3 overflow-auto rounded-xl border bg-bg p-4 text-xs leading-relaxed">{log || "—"}</pre>
      </div>
    </Container>
  );
}

