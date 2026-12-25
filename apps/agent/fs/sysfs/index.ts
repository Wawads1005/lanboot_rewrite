import type { KernelFs } from "@/fs/kernel";
import { NodeKernelFs } from "@/fs/kernel/node";
import { BusController } from "@/fs/sysfs/buses/controller";
import { ModuleController } from "@/fs/sysfs/modules/controller";
import { BlockController } from "@/fs/sysfs/blocks/controller";
import { DeviceController } from "@/fs/sysfs/devices/controller";

class SysFs {
  readonly bus: BusController;
  readonly module: ModuleController;
  readonly block: BlockController;
  readonly devices: DeviceController;

  constructor(private readonly fs: KernelFs) {
    this.bus = new BusController(this.fs);
    this.module = new ModuleController(this.fs);
    this.block = new BlockController(this.fs);
    this.devices = new DeviceController(this.fs);
  }

  static open(fs?: KernelFs) {
    const sysfs = new SysFs(fs ?? new NodeKernelFs("/sys"));

    return sysfs;
  }
}

export { SysFs };
