import path from "node:path";

import { Block } from "@/fs/sysfs/blocks/block";

class Partition extends Block {
  async number() {
    const pathname = path.join(this.pathname, "partition");
    const raw = await this.fs.readFile(pathname);

    return Number(raw);
  }

  async start() {
    const pathname = path.join(this.pathname, "start");
    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }
}

export { Partition };
