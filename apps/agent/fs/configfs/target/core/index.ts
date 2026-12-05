import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { BlockStorageController } from "@/fs/configfs/target/core/storages/controllers/block";
import { FileStorageController } from "@/fs/configfs/target/core/storages/controllers/file";
import { RamdiskStorageController } from "@/fs/configfs/target/core/storages/controllers/ramdisk";
import { PscsiStorageController } from "@/fs/configfs/target/core/storages/controllers/pscsi";

class Core {
  readonly block: BlockStorageController;
  readonly file: FileStorageController;
  readonly ramdisk: RamdiskStorageController;
  readonly pscsi: PscsiStorageController;

  constructor(
    private readonly fs: KernelFs,
    private readonly target: string,
  ) {
    this.block = new BlockStorageController(this.fs, this.pathname);
    this.file = new FileStorageController(this.fs, this.pathname);
    this.ramdisk = new RamdiskStorageController(this.fs, this.pathname);
    this.pscsi = new PscsiStorageController(this.fs, this.pathname);
  }

  get pathname() {
    return path.join(this.target, "core");
  }
}

export { Core };
