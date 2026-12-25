import type { KernelFs } from "@/fs/kernel";
import { Module } from "@/fs/sysfs/modules/module";

class ModuleController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "module";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);

    const modules: Module[] = [];

    for (const entry of entries) {
      if (entry.node !== "DIRECTORY") {
        continue;
      }

      const module = new Module(this.fs, this.pathname, entry.name);
      modules.push(module);
    }

    return modules;
  }
}

export { ModuleController };
