import { $ } from "zx";

import type { KernelFs } from "@/fs/kernel";
import { NodeKernelFs } from "@/fs/kernel/node";
import { ProcFs } from "@/fs/procfs";
import { Target } from "@/fs/configfs/target";

class ConfigFs {
  readonly target: Target;

  constructor(private readonly fs: KernelFs) {
    this.target = new Target(this.fs);
  }

  static get modules() {
    return [
      "target_core_mod",
      "target_core_pscsi",
      "target_core_file",
      "target_core_iblock",
    ];
  }

  static get filesystems() {
    return "configfs";
  }

  static get pathname() {
    return "/sys/kernel/config";
  }

  static open(fs?: KernelFs) {
    const configfs = new ConfigFs(fs ?? new NodeKernelFs(this.pathname));

    return configfs;
  }

  static async mount() {
    const procfs = ProcFs.open();

    const mountInfos = await procfs.process.self.mountInfos();

    const isMounted = mountInfos.some(
      (mountInfo) =>
        mountInfo.filesystem === this.filesystems &&
        mountInfo.mountPoint === this.pathname,
    );

    if (isMounted) {
      return;
    }

    await $`mount -t ${this.filesystems} none ${this.pathname}`;
  }

  static async loadModules() {
    await $`modprobe ${this.modules}`;
  }
}

export { ConfigFs };
