import type { KernelFs } from "@/fs/kernel";
import { NodeKernelFs } from "@/fs/kernel/node";
import { ProcessController } from "@/fs/procfs/processes/controller";

class ProcFs {
  readonly process: ProcessController;

  constructor(private readonly fs: KernelFs) {
    this.process = new ProcessController(this.fs);
  }

  static open(fs?: KernelFs) {
    const procfs = new ProcFs(fs ?? new NodeKernelFs("/proc"));

    return procfs;
  }
}

export { ProcFs };
