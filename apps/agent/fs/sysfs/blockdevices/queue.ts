import path from "node:path";

import type { KernelFs } from "@/fs/kernel";

class Queue {
  constructor(
    private readonly fs: KernelFs,
    private readonly block: string,
  ) {}

  get pathname() {
    return path.join(this.block, "queue");
  }

  async addRandom() {
    const pathname = path.join(this.pathname, "add_random");

    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  async asynchronousDepth() {
    const pathname = path.join(this.pathname, "async_depth");

    const hasAsynchronousDepth = await this.fs.exists(pathname);

    if (!hasAsynchronousDepth) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return Number(raw);
  }

  async rotational() {
    const pathname = path.join(this.pathname, "rotational");

    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  async zoned() {
    const pathname = path.join(this.pathname, "zoned");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }
}

export { Queue };
