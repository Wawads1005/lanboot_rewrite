import path from "node:path";

import type { KernelFs } from "@/fs/kernel";

class Power {
  constructor(
    private readonly fs: KernelFs,
    private readonly device: string,
  ) {}

  get pathname() {
    return path.join(this.device, "power");
  }
}

export { Power };
