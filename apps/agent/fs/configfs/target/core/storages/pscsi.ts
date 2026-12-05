import {
  Storage,
  type StorageConstructor,
  type StorageInfo,
} from "@/fs/configfs/target/core/storages/storage";
import { PassthroughAttributes } from "@/fs/configfs/target/core/storages/attributes/passthrough";

interface PscsiStorageInfo extends StorageInfo {
  channelId: number;
  targetId: number;
  lun: number;
  hostId: number | "PHBA Mode";
  vendor: string | null;
  model: string | null;
  revision: string | null;
}

const PscsiStorage: StorageConstructor = class extends Storage<PscsiStorageInfo> {
  readonly attributes = new PassthroughAttributes(this.fs, this.pathname);

  protected parseStorageInfo(
    raw: string,
  ): Omit<PscsiStorageInfo, keyof StorageInfo> {
    const channelId = raw.match(/Channel ID:\s*(\d+)/);
    const targetId = raw.match(/Target ID:\s*(\d+)/);
    const lun = raw.match(/LUN:\s*(\d+)/);
    const hostId = raw.match(/Host ID:\s*(PHBA Mode|\d+)/);

    const vendor = raw.match(/Vendor:\s*(.*?)\s+Model:/);
    const model = raw.match(/Model:\s*(.*?)\s+Rev:/);
    const revision = raw.match(/Rev:\s*(.*?)\s*$/m);

    if (!channelId || !targetId || !lun || !hostId) {
      throw new Error(`Invalid PSCSI info format: ${raw}`);
    }

    return {
      channelId: Number(channelId[1]),
      targetId: Number(targetId[1]),
      lun: Number(lun[1]),
      hostId: hostId[1] === "PHBA Mode" ? "PHBA Mode" : Number(hostId[1]),
      vendor: vendor?.[1]?.trim() || null,
      model: model?.[1]?.trim() || null,
      revision: revision?.[1]?.trim() || null,
    };
  }
};

export { PscsiStorage };
