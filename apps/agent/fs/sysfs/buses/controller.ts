import type { KernelFs } from "@/fs/kernel";
import { Bus } from "@/fs/sysfs/buses/bus";

class BusController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "bus";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);

    const buses: Bus[] = [];

    for (const entry of entries) {
      if (entry.node !== "DIRECTORY") {
        continue;
      }

      const bus = new Bus(this.fs, this.pathname, entry.name);
      buses.push(bus);
    }

    return buses;
  }
}

export { BusController };
