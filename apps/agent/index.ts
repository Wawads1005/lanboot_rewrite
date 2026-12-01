import { createServer, startServer, stopServer } from "@/lib/server";
import { SysFs } from "@/fs/sysfs";
import { LoopBlockDevice, ScsiBlockDevice } from "@/fs/sysfs/blockdevice";

const sysfs = SysFs.open();

const blocks = await sysfs.block.findMany();

for (const block of blocks) {
  if (block instanceof ScsiBlockDevice) {
    console.log(await block.model());
  }

  if (block instanceof LoopBlockDevice) {
    console.log(await block.sizeLimit());
  }
}

try {
  const app = await createServer();
  const address = await startServer(app);

  console.log(`[LOG]: Server listening on: unix://${address}`);

  const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

  for (const signal of signals) {
    process.once(signal, stopServer(app));
  }
} catch (error) {
  if (error instanceof Error) {
    console.error(`[ERROR]: ${error.message}`);
  }
}
