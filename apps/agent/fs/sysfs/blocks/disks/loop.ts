import path from "node:path";

import { Disk } from "@/fs/sysfs/blocks/disks/disk";

class Loop extends Disk {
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
}

export { Loop };
