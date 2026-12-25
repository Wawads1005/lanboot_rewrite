import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { Device } from "@/fs/sysfs/devices/device";
import { Driver } from "@/fs/sysfs/buses/drivers/driver";

class Bus {
  constructor(
    protected readonly fs: KernelFs,
    protected readonly block: string,
    readonly name: string,
  ) {}

  get pathname() {
    return path.join(this.block, this.name);
  }

  async devices() {
    const pathname = path.join(this.pathname, "devices");
    const entries = await this.fs.readdir(pathname);

    const devices: Device[] = [];

    for (const entry of entries) {
      if (entry.node !== "SYMLINK") {
        continue;
      }

      const target = await this.fs.readlink(path.join(pathname, entry.name));
      const { dir, base } = path.parse(target);

      const device = new Device(this.fs, dir, base);
      devices.push(device);
    }

    return devices;
  }

  async drivers() {
    const pathname = path.join(this.pathname, "drivers");
    const entries = await this.fs.readdir(pathname);

    const drivers: Driver[] = [];

    for (const entry of entries) {
      if (entry.node !== "DIRECTORY") {
        continue;
      }

      const driver = new Driver(this.fs, pathname, entry.name);
      drivers.push(driver);
    }

    return drivers;
  }
}

export { Bus };
