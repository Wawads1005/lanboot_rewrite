import path from "node:path";

import { DiskBlockDevice } from "@/fs/sysfs/blockdevices/disks/disk";

class NvmeBlockDevice extends DiskBlockDevice {
  get nvme() {
    return path.join(this.pathname, "device");
  }

  async uuid() {
    const pathname = path.join(this.pathname, "uuid");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }

  async wwid() {
    const pathname = path.join(this.pathname, "wwid");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }

  async model() {
    const pathname = path.join(this.nvme, "model");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }

  async serial() {
    const pathname = path.join(this.nvme, "serial");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }
}

export { NvmeBlockDevice };
