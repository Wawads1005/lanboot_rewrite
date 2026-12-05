import { createServer, startServer, stopServer } from "@/lib/server";
import { ConfigFs } from "@/fs/configfs";

try {
  const app = await createServer();
  const address = await startServer(app);

  console.log(`[LOG]: Server listening on: unix://${address}`);

  await ConfigFs.mount();
  await ConfigFs.loadModules();

  const cfs = ConfigFs.open();
  const storages = await cfs.target.core.file.findMany();

  for (const storage of storages) {
    console.log(await storage.info());
  }

  console.log(await cfs.target.core.file.findOne("master"));

  const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

  for (const signal of signals) {
    process.once(signal, stopServer(app));
  }
} catch (error) {
  if (error instanceof Error) {
    console.error(`[ERROR]: ${error.message}`);
  }
}
