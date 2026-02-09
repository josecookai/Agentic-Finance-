import type { FastifyRequest } from "fastify";
import { ApiError } from "./errors.js";

export function requireApiKey(request: FastifyRequest): void {
  const expected = process.env.API_KEY;
  if (!expected) {
    throw new ApiError("PROVIDER_ERROR", "API_KEY not configured.", 500);
  }
  const header = request.headers["authorization"];
  const token = typeof header === "string" ? header.replace(/^Bearer\s+/i, "") : "";
  if (!token || token !== expected) {
    throw new ApiError("UNAUTHORIZED", "Invalid API key.", 401);
  }
}

