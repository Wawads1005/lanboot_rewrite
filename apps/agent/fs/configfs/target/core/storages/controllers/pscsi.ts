import type { KernelFs } from "@/fs/kernel";
import {
  PscsiStorage,
  type PscsiStorageInfo,
} from "@/fs/configfs/target/core/storages/pscsi";
import {
  StorageController,
  type StorageInput,
} from "@/fs/configfs/target/core/storages/controllers/storage";

interface PscsiStorageInput extends StorageInput {
  udevPath: string;
  hostId?: number;
  channelId: number;
  targetId: number;
  lunId: number;
}

class PscsiStorageController extends StorageController<
  PscsiStorageInfo,
  PscsiStorage,
  PscsiStorageInput
> {
  protected Constructor = PscsiStorage;

  constructor(fs: KernelFs, core: string) {
    super(fs, core, "pscsi");
  }

  async create(input: PscsiStorageInput): Promise<PscsiStorage> {
    const controls: string[] = [
      `scsi_channel_id=${input.channelId}`,
      `scsi_target_id=${input.targetId}`,
      `scsi_lun_id=${input.lunId}`,
    ];

    if (typeof input.hostId !== "undefined") {
      controls.push(`scsi_host_id=${input.hostId}`);
    }

    const storage = await this.provision(input.name, controls.join(","));

    await storage.udevPath(input.udevPath);

    return storage;
  }
}

export { PscsiStorageController };
