import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { Device } from "@/fs/sysfs/devices/device";
import { Module } from "@/fs/sysfs/modules/module";

class Driver {
  constructor(
    private readonly fs: KernelFs,
    private readonly bus: string,
    readonly name: string,
  ) {}

  get pathname() {
    return path.join(this.bus, this.name);
  }

  async devices() {
    const entries = await this.fs.readdir(this.pathname);
    const devices: Device[] = [];

    for (const entry of entries) {
      if (entry.node !== "SYMLINK") {
        continue;
      }

      const excludedDirectories = ["module"];

      if (excludedDirectories.includes(entry.name)) {
        continue;
      }

      const pathname = path.join(this.pathname, entry.name);
      const target = await this.fs.readlink(pathname);
      const { dir, base } = path.parse(target);

      const device = new Device(this.fs, dir, base);

      devices.push(device);
    }

    return devices;
  }

  async module() {
    const pathname = path.join(this.pathname, "module");
    const hasModule = await this.fs.exists(pathname);

    if (!hasModule) {
      return null;
    }

    const stats = await this.fs.lstat(pathname);

    if (stats.node !== "SYMLINK") {
      return null;
    }

    const target = await this.fs.readlink(pathname);
    const { dir, base } = path.parse(target);

    const module = new Module(this.fs, dir, base);

    return module;
  }
}

export { Driver };
