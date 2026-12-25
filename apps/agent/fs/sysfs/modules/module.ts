import path from "node:path";

import type { KernelFs } from "@/fs/kernel";

class Module {
  constructor(
    private readonly fs: KernelFs,
    private readonly module: string,
    readonly name: string,
  ) {}

  get pathname() {
    return path.join(this.module, this.name);
  }

  async parameters() {
    const pathname = path.join(this.pathname, "parameters");
    const hasParameters = await this.fs.exists(pathname);

    if (!hasParameters) {
      return null;
    }

    const stats = await this.fs.lstat(pathname);

    if (stats.node !== "DIRECTORY") {
      return null;
    }

    const entries = await this.fs.readdir(pathname);
    const records: Record<string, string | null> = {};

    for (const entry of entries) {
      if (entry.node !== "FILE") {
        continue;
      }

      const stats = await this.fs.lstat(path.join(pathname, entry.name));

      const isReadable = (stats.mode & 0o400) !== 0;

      if (!isReadable) {
        continue;
      }

      const raw = await this.fs.readFile(path.join(pathname, entry.name));

      records[entry.name] = raw.length ? raw.trim() : null;
    }

    return records;
  }
}

export { Module };
