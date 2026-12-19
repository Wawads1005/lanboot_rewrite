import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { Power } from "@/fs/sysfs/devices/power";

type DeviceInput = [fs: KernelFs, devices: string, name: string];

class Device {
  protected readonly fs: KernelFs;
  protected readonly devices: string;
  readonly name: string;
  readonly power: Power;

  constructor(...input: DeviceInput) {
    const [fs, devices, name] = input;

    this.fs = fs;
    this.devices = devices;
    this.name = name;
    this.power = new Power(this.fs, this.pathname);
  }

  get pathname() {
    return path.join(this.devices, this.name);
  }

  async uevent() {
    const pathname = path.join(this.pathname, "uevent");

    const raw = await this.fs.readFile(pathname);
    const lines = raw.split(/\s+/).filter(Boolean);

    const events: Record<string, string | null> = {};

    for (const line of lines) {
      const separator = line.indexOf("=");

      if (separator === -1) {
        continue;
      }

      const key = line.slice(0, separator);
      const value = line.slice(separator + 1);

      if (!key) {
        continue;
      }

      events[key] = value;
    }

    return events;
  }

  async device() {
    const pathname = path.join(this.pathname, "device");
    const hasParent = await this.fs.exists(pathname);

    if (!hasParent) {
      return null;
    }

    const stats = await this.fs.lstat(pathname);

    if (stats.node !== "SYMLINK") {
      return null;
    }

    const target = await this.fs.readlink(pathname);
    const { dir, base } = path.parse(target);

    const device = new Device(this.fs, dir, base);

    return device;
  }

  async subsystem() {
    const pathname = path.join(this.pathname, "subsystem");
    const hasSubsystem = await this.fs.exists(pathname);

    if (!hasSubsystem) {
      return null;
    }

    const target = await this.fs.readlink(pathname);
    const { base } = path.parse(target);

    return base;
  }

  async children() {
    const entries = await this.fs.readdir(this.pathname);

    const children: Device[] = [];

    for (const entry of entries) {
      const pathname = path.join(this.pathname, entry.name);
      const uevent = path.join(pathname, "uevent");

      const hasUevent = await this.fs.exists(uevent);

      if (!hasUevent) {
        continue;
      }

      const args: DeviceInput = [this.fs, this.pathname, entry.name];

      const device = new Device(...args);
      children.push(device);
    }

    return children;
  }
}

export type { DeviceInput };
export { Device };
