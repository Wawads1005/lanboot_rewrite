import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import {
  BlockDevice,
  toBlockDeviceId,
} from "@/fs/sysfs/blockdevices/blockdevice";
import { ScsiBlockDevice } from "@/fs/sysfs/blockdevices/disks/scsi";
import { LoopBlockDevice } from "@/fs/sysfs/blockdevices/disks/loop";

class BlockDeviceController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "block";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);

    const blockDevices: BlockDevice[] = [];

    for await (const entry of entries) {
      const args: [fs: KernelFs, block: string, name: string] = [
        this.fs,
        this.pathname,
        entry.name,
      ];
      const pathname = path.join(this.pathname, entry.name);

      const { major } = toBlockDeviceId(
        await this.fs.readFile(path.join(pathname, "dev")),
      );

      if (major === 7) {
        const loop = new LoopBlockDevice(...args);

        blockDevices.push(loop);
        continue;
      }

      const subsystems = await BlockDevice.getSubsystems(this.fs, pathname);

      if (subsystems.includes("scsi")) {
        const scsi = new ScsiBlockDevice(...args);

        blockDevices.push(scsi);
        continue;
      }

      if (subsystems.includes("virtio") && !subsystems.includes("scsi")) {
        // [TODO]: Create a virtio block device class.
        continue;
      }

      if (subsystems.includes("nvme")) {
        // [TODO]: Create an nvme block device class.
        continue;
      }
    }

    return blockDevices;
  }
}

export { BlockDeviceController };
