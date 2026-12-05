import { StorageController } from "@/fs/configfs/target/core/storages/controllers/storage";
import type { KernelFs } from "@/fs/kernel";
import {
  FileStorage,
  type FileStorageInfo,
} from "@/fs/configfs/target/core/storages/file";

class FileStorageController extends StorageController<
  FileStorageInfo,
  FileStorage
> {
  protected Constructor = FileStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "fileio");
  }
}

export { FileStorageController };
