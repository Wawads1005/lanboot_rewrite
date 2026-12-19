import type { KernelFs } from "@/fs/kernel";
import { NodeKernelFs } from "@/fs/kernel/node";
import { BlockDeviceController } from "@/fs/sysfs/blockdevices/controller";
import { DevicesController } from "@/fs/sysfs/devices/controller";

class SysFs {
  readonly block;
  readonly devices;

  constructor(private readonly fs: KernelFs) {
    this.block = new BlockDeviceController(this.fs);
    this.devices = new DevicesController(this.fs);
  }

  static open(fs?: KernelFs) {
    const sysfs = new SysFs(fs ?? new NodeKernelFs("/sys"));

    return sysfs;
  }
}

export { SysFs };
