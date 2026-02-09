import "dotenv/config";
import { createMemoryStore } from "./store/memoryStore.js";
import { createServer } from "./server.js";

const store = createMemoryStore();
const app = createServer({ store });

const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? "127.0.0.1";

await app.listen({ port, host });

