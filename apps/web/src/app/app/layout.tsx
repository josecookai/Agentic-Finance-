"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

function useDarkMode() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("af_theme");
    const shouldDark = saved === "dark";
    setDark(shouldDark);
    document.documentElement.classList.toggle("dark", shouldDark);
  }, []);

  return {
    dark,
    toggle: () => {
      const next = !dark;
      setDark(next);
      localStorage.setItem("af_theme", next ? "dark" : "light");
      document.documentElement.classList.toggle("dark", next);
    }
  };
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { dark, toggle } = useDarkMode();

  return (
    <div className="min-h-screen">
      <div className="border-b bg-bg/80 backdrop-blur">
        <Container className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm font-medium">
              Agentic Finance
            </Link>
            <nav className="hidden gap-4 text-sm text-muted md:flex">
              <Link href="/app">Onboarding</Link>
              <Link href="/app/approvals">Approvals</Link>
              <Link href="/app/tools">Tools</Link>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={toggle}>
              {dark ? "Light" : "Dark"}
            </Button>
          </div>
        </Container>
      </div>
      {children}
    </div>
  );
}

