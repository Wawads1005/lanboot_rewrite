import {
  BlockStorage,
  type BlockStorageInfo,
} from "@/fs/configfs/target/core/storages/block";
import { StorageController } from "@/fs/configfs/target/core/storages/controllers/storage";
import type { KernelFs } from "@/fs/kernel";

class BlockStorageController extends StorageController<
  BlockStorageInfo,
  BlockStorage
> {
  protected Constructor = BlockStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "iblock");
  }
}

export { BlockStorageController };
