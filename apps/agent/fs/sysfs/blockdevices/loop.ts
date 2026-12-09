import path from "node:path";

import { BlockDevice } from "@/fs/sysfs/blockdevices/blockdevice";

class LoopBlockDevice extends BlockDevice {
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
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  async offset() {
    const pathname = path.join(this.loop, "offset");
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }

  async sizeLimit() {
    const pathname = path.join(this.loop, "sizelimit");
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }
}

export { LoopBlockDevice };
