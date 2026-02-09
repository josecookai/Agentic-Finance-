"use client";

import { useCallback, useEffect, useState } from "react";

function load(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function useApi() {
  const [baseUrl, setBaseUrlState] = useState("http://127.0.0.1:8787");
  const [apiKey, setApiKeyState] = useState("");

  useEffect(() => {
    setBaseUrlState(load("af_baseUrl", "http://127.0.0.1:8787"));
    setApiKeyState(load("af_apiKey", ""));
  }, []);

  const setBaseUrl = useCallback((v: string) => {
    setBaseUrlState(v);
    localStorage.setItem("af_baseUrl", v);
  }, []);

  const setApiKey = useCallback((v: string) => {
    setApiKeyState(v);
    localStorage.setItem("af_apiKey", v);
  }, []);

  const request = useCallback(
    async (path: string, init: RequestInit, withAuth: boolean) => {
      const url = path.startsWith("http") ? path : `${baseUrl.replace(/\\/+$/, "")}${path}`;
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (withAuth) headers.authorization = `Bearer ${apiKey}`;

      const res = await fetch(url, {
        ...init,
        headers: { ...headers, ...(init.headers as any) }
      });
      const text = await res.text();
      const body = text ? JSON.parse(text) : {};
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${text}`);
      return body;
    },
    [apiKey, baseUrl]
  );

  const get = useCallback((path: string, withAuth = true) => request(path, { method: "GET" }, withAuth), [request]);
  const post = useCallback(
    (path: string, payload: any, withAuth = true) =>
      request(path, { method: "POST", body: JSON.stringify(payload ?? {}) }, withAuth),
    [request]
  );

  return { baseUrl, apiKey, setBaseUrl, setApiKey, get, post };
}

