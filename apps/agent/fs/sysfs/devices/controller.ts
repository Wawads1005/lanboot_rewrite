import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { Device, type DeviceInput } from "@/fs/sysfs/devices/device";

class DevicesController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "devices";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);
    const devices: Device[] = [];

    for (const entry of entries) {
      const pathname = path.join(this.pathname, entry.name);
      const uevent = path.join(pathname, "uevent");

      const hasUevent = await this.fs.exists(uevent);

      if (!hasUevent) {
        continue;
      }

      const args: DeviceInput = [this.fs, this.pathname, entry.name];

      const device = new Device(...args);
      devices.push(device);
    }

    return devices;
  }
}

export { DevicesController };
