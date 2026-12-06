import type { KernelFs } from "@/fs/kernel";
import {
  RamdiskStorage,
  type RamdiskStorageInfo,
} from "@/fs/configfs/target/core/storages/ramdisk";
import {
  StorageController,
  type StorageInput,
} from "@/fs/configfs/target/core/storages/controllers/storage";

interface RamdiskStorageInput extends StorageInput {
  pages: number;
}

class RamdiskStorageController extends StorageController<
  RamdiskStorageInfo,
  RamdiskStorage,
  RamdiskStorageInput
> {
  protected Constructor = RamdiskStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "rd_mcp");
  }

  async create(input: RamdiskStorageInput): Promise<RamdiskStorage> {
    const controls = [`rd_pages=${input.pages}`];

    return this.provision(input.name, controls.join(","));
  }
}

export { RamdiskStorageController };
