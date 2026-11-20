import { fastify, type FastifyInstance } from "fastify";
import path from "node:path";
import fs from "node:fs";

const socket = process.env.AGENT_SOCKET!;
const maxRetries = 5;

async function createServer() {
  const app = fastify();

  const { dir } = path.parse(socket);

  await fs.promises.mkdir(dir, { recursive: true, mode: 0o770 });
  await fs.promises.chmod(dir, 0o770);

  return app;
}

async function startServer(app: FastifyInstance, retries = 0): Promise<string> {
  try {
    const address = await app.listen({ path: socket });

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
        await fs.promises.unlink(socket);
        const address = await startServer(app, retries++);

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
