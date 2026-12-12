import path from "node:path";

import { DiskBlockDevice } from "@/fs/sysfs/blockdevices/disks/disk";
import { KernelFsError } from "@/fs/kernel/errors";

enum ScsiDevice {
  DirectAccess = 0,
  SequentialAccess = 1,
  WriteOnce = 4,
  CdDvd = 5,
  OpticalMemory = 7,
  MediumChanger = 8,
  EnclosureServices = 13,
  SimplifiedDirectAccess = 14,
  Unknown = 31,
}

class ScsiBlockDevice extends DiskBlockDevice {
  get device() {
    return path.join(this.pathname, "device");
  }

  async model() {
    const raw = await this.fs.readFile(path.join(this.device, "model"));

    return raw.trim();
  }

  async rev() {
    const raw = await this.fs.readFile(path.join(this.device, "rev"));

    return raw.trim();
  }

  async state() {
    const raw = await this.fs.readFile(path.join(this.device, "state"));

    return raw.trim();
  }

  async type() {
    const raw = await this.fs.readFile(path.join(this.device, "type"));

    return Number(raw) as ScsiDevice;
  }

  async vendor() {
    const raw = await this.fs.readFile(path.join(this.device, "vendor"));

    return raw.trim();
  }

  async wwid() {
    const pathname = path.join(this.device, "wwid");

    const hasWwid = await this.fs.exists(pathname);

    if (!hasWwid) {
      return null;
    }

    try {
      const raw = await this.fs.readFile(pathname);

      return raw.trim();
    } catch (error) {
      if (error instanceof KernelFsError && error.code === "ENXIO") {
        return null;
      }

      throw error;
    }
  }
}

export { ScsiBlockDevice, ScsiDevice };
