import {
  StorageController,
  type StorageInput,
} from "@/fs/configfs/target/core/storages/controllers/storage";
import type { KernelFs } from "@/fs/kernel";
import {
  FileStorage,
  type FileStorageInfo,
} from "@/fs/configfs/target/core/storages/file";

interface FileStorageInput extends StorageInput {
  file: string;
  size?: bigint;
  buffered?: boolean;
}

class FileStorageController extends StorageController<
  FileStorageInfo,
  FileStorage,
  FileStorageInput
> {
  protected Constructor = FileStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "fileio");
  }

  async create(input: FileStorageInput): Promise<FileStorage> {
    const controls: string[] = [`fd_dev_name=${input.file}`];

    if (input.size) {
      controls.push(`fd_dev_size=${input.size}`);
    }

    if (input.buffered) {
      controls.push("fd_buffered_io=1");
    }

    const storage = await this.provision(input.name, controls.join(","));

    await storage.udevPath(input.file);

    return storage;
  }
}

export { FileStorageController };
