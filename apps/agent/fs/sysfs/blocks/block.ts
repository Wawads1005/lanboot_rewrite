import path from "node:path";

import { Device } from "@/fs/sysfs/devices/device";

class Block extends Device {
  async size(): Promise<bigint> {
    const pathname = path.join(this.pathname, "size");
    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }

  async readOnly(): Promise<boolean> {
    const pathname = path.join(this.pathname, "ro");
    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }
}

export { Block };
