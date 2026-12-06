import { createServer, startServer, stopServer } from "@/lib/server";
import { LogicalVolumeManager } from "@/lvm";
import { SysFs } from "@/fs/sysfs";
import { LoopBlockDevice } from "@/fs/sysfs/blockdevices/loop";

try {
  const app = await createServer();
  const address = await startServer(app);

  console.log(`[LOG]: Server listening on: unix://${address}`);

  const lvm = new LogicalVolumeManager();

  const sysfs = SysFs.open();
  const blockDevices = await sysfs.block.findMany();

  for (const blockDevice of blockDevices) {
    if (blockDevice instanceof LoopBlockDevice) {
      const physicalVolume = await lvm.physicalVolume.findOne(
        `/dev/${blockDevice.name}`,
      );

      if (physicalVolume) {
        console.log(physicalVolume);
      }
    }
  }

  const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

  for (const signal of signals) {
    process.once(signal, stopServer(app));
  }
} catch (error) {
  if (error instanceof Error) {
    console.error(`[ERROR]: ${error.message}`);
  }
}
