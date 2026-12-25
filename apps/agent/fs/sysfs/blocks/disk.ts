import path from "node:path";

import { Block } from "@/fs/sysfs/blocks/block";

class Disk extends Block {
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
}

export { Disk };
