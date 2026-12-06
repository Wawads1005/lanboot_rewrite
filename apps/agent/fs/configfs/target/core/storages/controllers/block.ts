import {
  BlockStorage,
  type BlockStorageInfo,
} from "@/fs/configfs/target/core/storages/block";
import {
  StorageController,
  type StorageInput,
} from "@/fs/configfs/target/core/storages/controllers/storage";
import type { KernelFs } from "@/fs/kernel";

interface BlockStorageInput extends StorageInput {
  udevPath: string;
  readOnly?: boolean;
}

class BlockStorageController extends StorageController<
  BlockStorageInfo,
  BlockStorage,
  BlockStorageInput
> {
  protected readonly Constructor = BlockStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "iblock");
  }

  async create(input: BlockStorageInput): Promise<BlockStorage> {
    const controls: string[] = [`udev_path=${input.udevPath}`];

    if (input.readOnly) {
      controls.push("readonly=1");
    }

    const storage = await this.provision(input.name, controls.join(","));

    await storage.udevPath(input.udevPath);

    return storage;
  }
}

export { BlockStorageController };
