import Link from "next/link";
import { Container } from "./container";
import { Button } from "./button";

export function Header() {
  return (
    <div className="sticky top-0 z-10 border-b bg-bg/75 backdrop-blur">
      <Container className="flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm font-medium">
            Agentic Finance
          </Link>
          <nav className="hidden gap-4 text-sm text-muted md:flex">
            <Link href="/docs">Docs</Link>
            <Link href="/app">Dashboard</Link>
          </nav>
        </div>
        <Link href="/app">
          <Button variant="secondary">Get started</Button>
        </Link>
      </Container>
    </div>
  );
}

