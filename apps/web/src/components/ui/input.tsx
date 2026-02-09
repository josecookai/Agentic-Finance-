import React from "react";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`mt-2 w-full rounded-xl border bg-bg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent/30 ${
        props.className ?? ""
      }`}
    />
  );
}

