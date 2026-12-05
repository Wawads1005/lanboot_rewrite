import type { KernelFs } from "@/fs/kernel";
import path from "node:path";

abstract class StorageAttributes {
  constructor(
    protected readonly fs: KernelFs,
    protected readonly storage: string,
  ) {}

  get pathname() {
    return path.join(this.storage, "attrib");
  }
}

export { StorageAttributes };
