import path from "node:path";

import { BlockDevice } from "@/fs/sysfs/blockdevices/blockdevice";
import { PartitionBlockDevice } from "@/fs/sysfs/blockdevices/partition";

abstract class DiskBlockDevice extends BlockDevice {
  async capability() {
    const raw = await this.fs.readFile(path.join(this.pathname, "capability"));

    return Number.parseInt(raw, 16);
  }

  async diskSeq() {
    const raw = await this.fs.readFile(path.join(this.pathname, "diskseq"));

    return BigInt(raw);
  }

  async hidden() {
    const raw = await this.fs.readFile(path.join(this.pathname, "hidden"));

    return Number(raw) === 1;
  }

  async removable() {
    const raw = await this.fs.readFile(path.join(this.pathname, "removable"));

    return Number(raw) === 1;
  }

  async partitions() {
    const entries = await this.fs.readdir(this.pathname);
    const partitions: PartitionBlockDevice[] = [];

    for (const entry of entries) {
      if (entry.node !== "DIRECTORY") {
        continue;
      }

      const isPartition = await this.fs.exists(
        path.join(this.pathname, entry.name, "partition"),
      );

      if (!isPartition) {
        continue;
      }

      const partition = new PartitionBlockDevice(
        this.fs,
        this.pathname,
        entry.name,
      );

      partitions.push(partition);
    }

    return partitions;
  }
}

export { DiskBlockDevice };
