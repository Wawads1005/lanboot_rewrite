import { createServer, startServer, stopServer } from "@/lib/server";

const app = await createServer();
const address = await startServer(app);

console.log(`Server listening on: unix://${address}`);

const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

for (const signal of signals) {
  process.once(signal, stopServer(app));
}
