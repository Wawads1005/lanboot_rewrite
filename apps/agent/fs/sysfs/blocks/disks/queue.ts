import path from "node:path";

import type { KernelFs } from "@/fs/kernel";

class Queue {
  constructor(
    private readonly fs: KernelFs,
    private readonly disk: string,
  ) {}

  get pathname() {
    return path.join(this.disk, "queue");
  }

  async rotational() {
    const pathname = path.join(this.pathname, "rotational");
    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }
}

export { Queue };
