import type { KernelFs } from "@/fs/kernel";
import path from "node:path";

class Target {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "target";
  }

  /** Reads the target configuration dbroot. */
  async dbroot(): Promise<string>;
  /** Writes the `root` to the target configuration dbroot. */
  async dbroot(root: string): Promise<void>;
  async dbroot(root?: string) {
    const pathname = path.join(this.pathname, "dbroot");

    if (typeof root !== "undefined") {
      return await this.fs.writeFile(pathname, root);
    }

    const raw = await this.fs.readFile(pathname);

    return raw;
  }

  async version() {
    const raw = await this.fs.readFile(path.join(this.pathname, "version"));

    return raw;
  }
}

export { Target };
