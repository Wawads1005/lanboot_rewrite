import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import type { Storage } from "@/fs/configfs/target/core/storages/storage";
import { createStorage } from "@/fs/configfs/target/core/storages/factory";

class Core {
  constructor(
    private readonly fs: KernelFs,
    private readonly target: string,
  ) {}

  get pathname() {
    return path.join(this.target, "core");
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);
    const storages: Storage[] = [];

    for (const entry of entries) {
      if (entry.node !== "DIRECTORY") {
        continue;
      }

      const infoEntries = await this.fs.readdir(
        path.join(this.pathname, entry.name),
      );

      const nameEntry = infoEntries.find(
        (entry) => entry.node === "DIRECTORY" && !entry.name.startsWith("hba_"),
      );

      if (!nameEntry) {
        continue;
      }

      const pathname = path.join(this.pathname, entry.name, nameEntry.name);
      const storage = createStorage(this.fs, pathname);

      if (!storage) {
        continue;
      }

      storages.push(storage);
    }

    return storages;
  }
}

export { Core };
