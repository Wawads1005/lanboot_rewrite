import type { KernelFs } from "@/fs/kernel";
import {
  PscsiStorage,
  type PscsiStorageInfo,
} from "@/fs/configfs/target/core/storages/pscsi";
import { StorageController } from "@/fs/configfs/target/core/storages/controllers/storage";

class PscsiStorageController extends StorageController<
  PscsiStorageInfo,
  PscsiStorage
> {
  protected Constructor = PscsiStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "pscsi");
  }
}

export { PscsiStorageController };
