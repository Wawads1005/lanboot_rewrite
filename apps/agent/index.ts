import { createServer, startServer, stopServer } from "@/lib/server";
import { ProcFs } from "@/fs/procfs";
import { SysFs } from "@/fs/sysfs";
import { ScsiBlockDevice } from "@/fs/sysfs/blockdevices/scsi";

const sysfs = SysFs.open();
const procfs = ProcFs.open();

const mountInfos = await procfs.process.self.mountInfos();
const blockdevices = await sysfs.block.findMany();

for (const blockdevice of blockdevices) {
  if (blockdevice instanceof ScsiBlockDevice) {
    const blockDeviceId = await blockdevice.dev();

    const isMounted = mountInfos.some(
      (mountInfo) =>
        mountInfo.blockDeviceId.major === blockDeviceId.major &&
        mountInfo.blockDeviceId.minor === blockDeviceId.minor,
    );

    console.log(blockdevice.name, isMounted);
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
