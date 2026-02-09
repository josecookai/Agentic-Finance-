import React from "react";

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-6 shadow-soft">
      <div className="text-sm font-medium">{title}</div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

