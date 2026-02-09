"use client";

import { useEffect, useState } from "react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";

export default function ToolsPage() {
  const [toolsJson, setToolsJson] = useState<string>("(loading...)");

  useEffect(() => {
    fetch("/tools.json")
      .then((r) => r.text())
      .then(setToolsJson)
      .catch(() => setToolsJson("Failed to load tools.json (make sure you copied it into public/)."));
  }, []);

  return (
    <Container className="py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Tools</h1>
      <p className="mt-2 text-sm text-muted">
        Import this schema into your agent framework (function calling / tools). This copy is served from `public/tools.json`.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="tools.json">
          <pre className="overflow-auto rounded-xl border bg-bg p-4 text-xs leading-relaxed">{toolsJson}</pre>
        </Card>
        <Card title="Integration note">
          <div className="text-sm text-muted">
            The dashboard uses `API Base URL` + `API Key` to call the PoC API.
            Your agent should do the same, and call:
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>`POST /v1/transfers` then (if needed) `POST /v1/transfers/:id/approve`</li>
              <li>`POST /v1/payment-requests` then `POST /v1/payment-requests/:id/approve`</li>
            </ul>
          </div>
        </Card>
      </div>
    </Container>
  );
}

