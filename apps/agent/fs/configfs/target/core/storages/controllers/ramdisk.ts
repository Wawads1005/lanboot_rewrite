import type { KernelFs } from "@/fs/kernel";
import {
  RamdiskStorage,
  type RamdiskStorageInfo,
} from "@/fs/configfs/target/core/storages/ramdisk";
import { StorageController } from "@/fs/configfs/target/core/storages/controllers/storage";

class RamdiskStorageController extends StorageController<
  RamdiskStorageInfo,
  RamdiskStorage
> {
  protected Constructor = RamdiskStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "rd_mcp");
  }
}

export { RamdiskStorageController };
