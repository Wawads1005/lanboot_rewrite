import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { Device } from "@/fs/sysfs/devices/device";

class DeviceController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "devices";
  }

  async findMany() {
    const stack: string[] = [this.pathname];
    const devices: Device[] = [];

    while (stack.length > 0) {
      const current = stack.pop();

      if (!current) {
        break;
      }

      const entries = await this.fs.readdir(current);

      for (const entry of entries) {
        if (entry.node !== "DIRECTORY") {
          continue;
        }

        const pathname = path.join(current, entry.name);

        const hasUevent = await this.fs.exists(path.join(pathname, "uevent"));

        if (!hasUevent) {
          stack.push(pathname);
        } else {
          const device = new Device(this.fs, current, entry.name);

          devices.push(device);
        }
      }
    }

    return devices;
  }
}

export { DeviceController };
