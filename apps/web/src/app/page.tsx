import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Header } from "@/components/ui/header";

export default function Home() {
  return (
    <div>
      <Header />
      <main>
        <section className="relative overflow-hidden border-b">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[rgba(0,0,0,0.04)] dark:to-[rgba(255,255,255,0.06)]" />
          <Container className="py-20">
            <div className="max-w-3xl">
              <p className="text-sm text-muted">Agentic Finance</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
                Payments for AI agents.
                <span className="block text-muted">Crypto wallets + approval-first checkout.</span>
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-muted">
                A minimal, agent-first layer that turns “intent” into spend: transfers, payment requests, human approval,
                and pluggable rails.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/app">
                  <Button>Open dashboard</Button>
                </Link>
                <Link href="/docs">
                  <Button variant="secondary">How it works</Button>
                </Link>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border bg-card p-5 shadow-soft">
                  <div className="text-sm font-medium">Wallets</div>
                  <div className="mt-2 text-sm text-muted">Base/EVM + Sol (mock), USDC/ETH/SOL transfers.</div>
                </div>
                <div className="rounded-2xl border bg-card p-5 shadow-soft">
                  <div className="text-sm font-medium">Approvals</div>
                  <div className="mt-2 text-sm text-muted">Policy gates outflows; humans approve spend.</div>
                </div>
                <div className="rounded-2xl border bg-card p-5 shadow-soft">
                  <div className="text-sm font-medium">Tools</div>
                  <div className="mt-2 text-sm text-muted">One-call tools: send USDC, request payment, approve.</div>
                </div>
              </div>
            </div>
          </Container>
        </section>

        <section className="border-b">
          <Container className="py-16">
            <h2 className="text-2xl font-semibold tracking-tight">Use cases</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border bg-card p-6">
                <div className="text-sm font-medium">Book travel</div>
                <p className="mt-2 text-sm text-muted">Flights/hotels/restaurants via a payment request + approval.</p>
              </div>
              <div className="rounded-2xl border bg-card p-6">
                <div className="text-sm font-medium">Top up tokens</div>
                <p className="mt-2 text-sm text-muted">Create a checkout request for OpenRouter-like spend.</p>
              </div>
              <div className="rounded-2xl border bg-card p-6">
                <div className="text-sm font-medium">Tip on-chain</div>
                <p className="mt-2 text-sm text-muted">Send 5 USDC to an address/agent with policy controls.</p>
              </div>
            </div>
          </Container>
        </section>

        <section>
          <Container className="py-16">
            <div className="rounded-2xl border bg-card p-8">
              <h3 className="text-xl font-semibold tracking-tight">Run the PoC locally</h3>
              <p className="mt-2 text-sm text-muted">
                Start the API (`poc/`), then open this dashboard (`apps/web/`) and point it to your API URL + key.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a className="text-sm underline underline-offset-4" href="/docs">
                  Read docs
                </a>
                <a className="text-sm underline underline-offset-4" href="/app">
                  Start onboarding
                </a>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <footer className="border-t">
        <Container className="py-10 text-sm text-muted">
          Built for minimal UX. Rails are pluggable. Approval-first by default.
        </Container>
      </footer>
    </div>
  );
}

