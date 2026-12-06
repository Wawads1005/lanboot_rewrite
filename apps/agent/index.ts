import { createServer, startServer, stopServer } from "@/lib/server";
import { LogicalVolumeManager } from "@/lvm";

try {
  const app = await createServer();
  const address = await startServer(app);

  console.log(`[LOG]: Server listening on: unix://${address}`);

  const lvm = new LogicalVolumeManager();

  const vg = await lvm.volumeGroup.findOne("lanboot");

  console.log(vg);

  const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

  for (const signal of signals) {
    process.once(signal, stopServer(app));
  }
} catch (error) {
  if (error instanceof Error) {
    console.error(`[ERROR]: ${error.message}`);
  }
}
