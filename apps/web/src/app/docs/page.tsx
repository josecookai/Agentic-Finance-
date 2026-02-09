import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Header } from "@/components/ui/header";

export default function DocsPage() {
  return (
    <div>
      <Header />
      <Container className="py-12">
        <h1 className="text-3xl font-semibold tracking-tight">How to use this repo</h1>
        <p className="mt-3 text-sm text-muted">
          This page mirrors the repo’s structure. For full details, see `docs/` and `poc/`.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-lg font-semibold">1) Run the API (PoC)</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted">
              <li>Install Node 18+ and npm.</li>
              <li>
                In `poc/`, copy `.env.example` to `.env` and set `API_KEY`.
              </li>
              <li>Start the API: `npm run dev:api`.</li>
            </ol>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-lg font-semibold">2) Use the dashboard</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted">
              <li>Start the web app in `apps/web`.</li>
              <li>Open `/app` and paste API URL + API key.</li>
              <li>Create agent → create wallet → create requests → approve.</li>
            </ol>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border bg-card p-6">
          <h2 className="text-lg font-semibold">Agent tools</h2>
          <p className="mt-2 text-sm text-muted">
            Import the generic schema from `skills/payments/tools.json` into your agent framework.
          </p>
          <div className="mt-4">
            <Link className="text-sm underline underline-offset-4" href="/app">
              Open onboarding →
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}

