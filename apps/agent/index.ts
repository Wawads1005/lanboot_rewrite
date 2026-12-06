import { createServer, startServer, stopServer } from "@/lib/server";
import { ConfigFs } from "@/fs/configfs";

try {
  const app = await createServer();
  const address = await startServer(app);

  console.log(`[LOG]: Server listening on: unix://${address}`);

  await ConfigFs.mount();
  await ConfigFs.loadModules();

  const cfs = ConfigFs.open();
  const file = await cfs.target.core.file.create({
    name: "test-file",
    file: "/var/tmp/lanboot/test.img",
    size: 1024n,
  });
  const block = await cfs.target.core.block.create({
    name: "test-block",
    udevPath: "/dev/lanboot/master",
  });

  console.log({ file, block });

  const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

  for (const signal of signals) {
    process.once(signal, stopServer(app));
  }
} catch (error) {
  if (error instanceof Error) {
    console.error(`[ERROR]: ${error.message}`);
  }
}
