import fs from "node:fs";
import path from "node:path";
import { fastify, type FastifyInstance } from "fastify";

import { config } from "@/lib/config";

const maxRetries = 5;
const { dir } = path.parse(config.AGENT_SOCKET);

async function createServer() {
  const app = fastify();

  // [TODO]: When deploy can safely remove this, as systemd will handle it.
  await fs.promises.mkdir(dir, { recursive: true, mode: 0o750 });
  await fs.promises.chown(dir, 0, config.AGENT_GROUP_ID);

  return app;
}

async function startServer(app: FastifyInstance, retries = 0): Promise<string> {
  try {
    const address = await app.listen({ path: config.AGENT_SOCKET });

    await fs.promises.chown(address, 0, config.AGENT_GROUP_ID);
    await fs.promises.chmod(address, 0o660);

    return address;
  } catch (error) {
    if (retries > maxRetries) {
      throw new Error("too many retries");
    }

    if (
      error instanceof Error &&
      "code" in error &&
      typeof error.code === "string"
    ) {
      if (error.code === "EADDRINUSE") {
        await fs.promises.unlink(config.AGENT_SOCKET);
        const address = await startServer(app, retries + 1);

        return address;
      }
    }

    throw error;
  }
}

function stopServer(app: FastifyInstance) {
  return async () => await app.close();
}

export { createServer, startServer, stopServer };
