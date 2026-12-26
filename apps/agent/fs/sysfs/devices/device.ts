import path from "node:path";
import os from "node:os";

import type { KernelFs } from "@/fs/kernel";
import { Power } from "@/fs/sysfs/devices/power";
import { Driver } from "@/fs/sysfs/drivers/driver";

interface DeviceSubsystem {
  type: "bus" | "class";
  name: string;
}

interface DeviceId {
  major: number;
  minor: number;
}

function toDeviceId(raw: string): DeviceId {
  const [major = 0, minor = 0] = raw.trim().split(":", 2).map(Number);

  return { major, minor };
}

class Device {
  constructor(
    protected readonly fs: KernelFs,
    protected readonly devices: string,
    readonly name: string,
  ) {}

  get pathname() {
    return path.join(this.devices, this.name);
  }

  async uevent() {
    const pathname = path.join(this.pathname, "uevent");

    const raw = await this.fs.readFile(pathname);
    const lines = raw.split(os.EOL);

    const records: Record<string, string | null> = {};

    for (const line of lines) {
      const separatorIdx = line.indexOf("=");

      if (separatorIdx === -1) {
        continue;
      }

      const key = line.slice(0, separatorIdx);
      const value = line.slice(separatorIdx + 1);

      if (!key) {
        continue;
      }

      records[key] = value ? value.trim() : null;
    }

    return records;
  }

  async power() {
    const pathname = path.join(this.pathname, "power");
    const hasPower = await this.fs.exists(pathname);

    if (!hasPower) {
      return null;
    }

    const stats = await this.fs.lstat(pathname);

    if (stats.node !== "DIRECTORY") {
      return null;
    }

    const power = new Power(this.fs, this.pathname);

    return power;
  }

  async subsystem(): Promise<DeviceSubsystem | null> {
    const pathname = path.join(this.pathname, "subsystem");
    const hasSubsystem = await this.fs.exists(pathname);

    if (!hasSubsystem) {
      return null;
    }

    const stats = await this.fs.lstat(pathname);

    if (stats.node !== "SYMLINK") {
      return null;
    }

    const target = await this.fs.readlink(pathname);
    const { dir, base } = path.parse(target);

    return { type: dir, name: base } as DeviceSubsystem;
  }

  async device() {
    const pathname = path.join(this.pathname, "device");
    const hasDevice = await this.fs.exists(pathname);

    if (!hasDevice) {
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

  async children() {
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

  async parent() {
    let { dir: current } = path.parse(this.pathname);

    while (current !== "devices") {
      const isDevice = await this.fs.exists(path.join(current, "uevent"));

      const { dir, base } = path.parse(current);

      if (isDevice) {
        const device = new Device(this.fs, dir, base);

        return device;
      }

      current = dir;
    }

    return null;
  }

  async deviceId(): Promise<DeviceId | null> {
    const pathname = path.join(this.pathname, "dev");

    const hasDeviceId = await this.fs.exists(pathname);

    if (!hasDeviceId) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);
    const deviceId = toDeviceId(raw);

    return deviceId;
  }

  async driver() {
    const pathname = path.join(this.pathname, "driver");

    const hasDriver = await this.fs.exists(pathname);

    if (!hasDriver) {
      return null;
    }

    const stats = await this.fs.lstat(pathname);

    if (stats.node !== "SYMLINK") {
      return null;
    }

    const target = await this.fs.readlink(pathname);
    const { dir, base } = path.parse(target);

    const driver = new Driver(this.fs, dir, base);

    return driver;
  }
}

export type { DeviceSubsystem, DeviceId };
export { Device, toDeviceId };
