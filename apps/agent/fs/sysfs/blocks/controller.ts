import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { Disk } from "@/fs/sysfs/blocks/disks/disk";
import { Loop } from "@/fs/sysfs/blocks/disks/loop";
import { DeviceMapper } from "@/fs/sysfs/blocks/disks/device-mapper";

class BlockController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "block";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);
    const disks: Disk[] = [];

    for (const entry of entries) {
      if (entry.node !== "SYMLINK") {
        continue;
      }

      const pathname = path.join(this.pathname, entry.name);
      const target = await this.fs.readlink(pathname);
      const { dir: devices, base: name } = path.parse(target);
      const args: [fs: KernelFs, devices: string, name: string] = [
        this.fs,
        devices,
        name,
      ];

      const hasLoop = await this.fs.exists(path.join(target, "loop"));

      /**
       * Detached loop doesn't have a loop directory.
       * [TODO]: Find a better way what to do with detached loop.
       */
      if (hasLoop || name.startsWith("loop")) {
        const loop = new Loop(...args);

        disks.push(loop);
        continue;
      }

      const hasDeviceMapper = await this.fs.exists(path.join(target, "dm"));

      if (hasDeviceMapper) {
        const deviceMapper = new DeviceMapper(...args);

        disks.push(deviceMapper);
        continue;
      }

      const disk = new Disk(...args);

      disks.push(disk);
    }

    return disks;
  }
}

export { BlockController };
