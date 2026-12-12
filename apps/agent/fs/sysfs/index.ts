import type { KernelFs } from "@/fs/kernel";
import { NodeKernelFs } from "@/fs/kernel/node";
import { BlockDeviceController } from "@/fs/sysfs/blockdevices/controller";

class SysFs {
  readonly block;

  constructor(private readonly fs: KernelFs) {
    this.block = new BlockDeviceController(this.fs);
  }

  static open(fs?: KernelFs) {
    const sysfs = new SysFs(fs ?? new NodeKernelFs("/sys/class"));

    return sysfs;
  }
}

export { SysFs };
