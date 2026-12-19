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
  get scsi() {
    return path.join(this.pathname, "device");
  }

  async model() {
    const raw = await this.fs.readFile(path.join(this.scsi, "model"));

    return raw.trim();
  }

  async revision() {
    const raw = await this.fs.readFile(path.join(this.scsi, "rev"));

    return raw.trim();
  }

  async state() {
    const raw = await this.fs.readFile(path.join(this.scsi, "state"));

    return raw.trim();
  }

  async type() {
    const raw = await this.fs.readFile(path.join(this.scsi, "type"));

    return Number(raw) as ScsiDevice;
  }

  async vendor() {
    const raw = await this.fs.readFile(path.join(this.scsi, "vendor"));

    return raw.trim();
  }

  async wwid() {
    const pathname = path.join(this.scsi, "wwid");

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
