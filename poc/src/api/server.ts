import Fastify from "fastify";
import cors from "@fastify/cors";
import { toErrorResponse } from "./errors.js";
import type { MemoryStore } from "./store/memoryStore.js";
import { registerV1Routes } from "./v1/routes.js";

export type AppDeps = {
  store: MemoryStore;
};

export function createServer(deps: AppDeps) {
  const app = Fastify({ logger: true });

  app.register(cors, {
    origin: true,
    credentials: false
  });

  app.setErrorHandler((err, _req, reply) => {
    const { statusCode, body } = toErrorResponse(err);
    reply.code(statusCode).send(body);
  });

  app.get("/healthz", async () => ({ ok: true }));

  app.register(registerV1Routes, { prefix: "/v1", deps });

  return app;
}
