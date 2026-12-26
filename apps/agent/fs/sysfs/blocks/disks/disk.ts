import path from "node:path";

import { Block } from "@/fs/sysfs/blocks/block";
import { Partition } from "@/fs/sysfs/blocks/partition";
import { Queue } from "@/fs/sysfs/blocks/disks/queue";

class Disk extends Block {
  readonly queue = new Queue(this.fs, this.pathname);

  async removable(): Promise<boolean> {
    const pathname = path.join(this.pathname, "removable");
    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  async hidden(): Promise<boolean> {
    const pathname = path.join(this.pathname, "hidden");
    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  async partitions() {
    const children = await this.children();
    const partitions: Partition[] = [];

    for (const child of children) {
      const pathname = path.join(this.pathname, child.name);
      const isPartition = await this.fs.exists(
        path.join(pathname, "partition"),
      );

      if (!isPartition) {
        continue;
      }

      const partition = new Partition(this.fs, this.pathname, child.name);

      partitions.push(partition);
    }

    return partitions;
  }
}

export { Disk };
