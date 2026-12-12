import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { BlockDevice } from "@/fs/sysfs/blockdevices/blockdevice";
import { ScsiBlockDevice } from "@/fs/sysfs/blockdevices/disks/scsi";
import { LoopBlockDevice } from "@/fs/sysfs/blockdevices/disks/loop";
import { PartitionBlockDevice } from "@/fs/sysfs/blockdevices/partition";

class BlockDeviceController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "block";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);

    const blockDevices: BlockDevice[] = [];

    for await (const entry of entries) {
      const pathname = path.join(this.pathname, entry.name);
      const isScsi = await this.fs.exists(path.join(pathname, "device"));

      if (isScsi) {
        const scsiBlockDevice = new ScsiBlockDevice(
          this.fs,
          this.pathname,
          entry.name,
        );

        blockDevices.push(scsiBlockDevice);
        continue;
      }

      const isPartition = await this.fs.exists(
        path.join(pathname, "partition"),
      );

      if (isPartition) {
        const partitionBlockDevice = new PartitionBlockDevice(
          this.fs,
          this.pathname,
          entry.name,
        );

        blockDevices.push(partitionBlockDevice);
        continue;
      }

      const isLoop =
        (await this.fs.exists(path.join(pathname, "loop"))) ||
        entry.name.startsWith("loop");

      if (isLoop) {
        const loopBlockDevice = new LoopBlockDevice(
          this.fs,
          this.pathname,
          entry.name,
        );

        blockDevices.push(loopBlockDevice);
        continue;
      }
    }

    return blockDevices;
  }
}

export { BlockDeviceController };
