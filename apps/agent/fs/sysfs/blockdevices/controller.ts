import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { BlockDevice } from "@/fs/sysfs/blockdevices/blockdevice";
import { Device, type DeviceInput } from "@/fs/sysfs/devices/device";
import { ScsiBlockDevice } from "@/fs/sysfs/blockdevices/disks/scsi";
import { LoopBlockDevice } from "@/fs/sysfs/blockdevices/disks/loop";
import { NvmeBlockDevice } from "@/fs/sysfs/blockdevices/disks/nvme";
import { PartitionBlockDevice } from "@/fs/sysfs/blockdevices/partition";

class BlockDeviceController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "class/block";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);

    const blockDevices: BlockDevice[] = [];

    for await (const entry of entries) {
      const pathname = path.join(this.pathname, entry.name);
      const target = await this.fs.readlink(pathname);
      const { dir, name } = path.parse(target);

      const args: DeviceInput = [this.fs, dir, name];

      const hasPartition = await this.fs.exists(
        path.join(pathname, "partition"),
      );

      if (hasPartition) {
        const partition = new PartitionBlockDevice(...args);

        blockDevices.push(partition);
        continue;
      }

      const hasLoop = await this.fs.exists(path.join(pathname, "loop"));

      if (hasLoop) {
        const loop = new LoopBlockDevice(...args);

        blockDevices.push(loop);
        continue;
      }

      const hasDeviceMapper = await this.fs.exists(path.join(pathname, "dm"));

      if (hasDeviceMapper) {
        // [TODO]: Create a device mapper blockdevice.
        continue;
      }

      let device: Device | null = new Device(...args);

      const subsystems = new Set<string>();

      while (device) {
        const subsystem = await device.subsystem();

        if (subsystem) {
          subsystems.add(subsystem);
        }

        device = await device.device();
      }

      if (subsystems.has("scsi")) {
        const scsi = new ScsiBlockDevice(...args);

        blockDevices.push(scsi);
        continue;
      }

      if (subsystems.has("nvme")) {
        const nvme = new NvmeBlockDevice(...args);

        blockDevices.push(nvme);
        continue;
      }

      const blockDevice = new BlockDevice(...args);

      blockDevices.push(blockDevice);
    }

    return blockDevices;
  }
}

export { BlockDeviceController };
