import path from "node:path";

import { DiskBlockDevice } from "@/fs/sysfs/blockdevices/disks/disk";

class LoopBlockDevice extends DiskBlockDevice {
  get loop() {
    return path.join(this.pathname, "loop");
  }

  async backingFile() {
    const pathname = path.join(this.loop, "backing_file");
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }

  async autoClear() {
    const pathname = path.join(this.loop, "autoclear");
    const hasAutoClear = await this.fs.exists(pathname);

    if (!hasAutoClear) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  async offset() {
    const pathname = path.join(this.loop, "offset");
    const hasOffset = await this.fs.exists(pathname);

    if (!hasOffset) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }

  async sizeLimit() {
    const pathname = path.join(this.loop, "sizelimit");
    const hasSizeLimit = await this.fs.exists(pathname);

    if (!hasSizeLimit) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }
}

export { LoopBlockDevice };
