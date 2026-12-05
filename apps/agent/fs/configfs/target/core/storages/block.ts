import {
  Storage,
  type StorageConstructor,
  type StorageInfo,
} from "@/fs/configfs/target/core/storages/storage";
import { SbcAttributes } from "@/fs/configfs/target/core/storages/attributes/sbc";

interface BlockStorageInfo extends StorageInfo {
  device: string | null;
  udevPath: string | null;
  readonly: boolean;
  exclusive: boolean | null;
  major: number;
  minor: number;
  claimed: string | null;
}

const BlockStorage: StorageConstructor<BlockStorageInfo> = class extends Storage<BlockStorageInfo> {
  readonly attributes = new SbcAttributes(this.fs, this.pathname);

  protected parseStorageInfo(
    raw: string,
  ): Omit<BlockStorageInfo, keyof StorageInfo> {
    const device = raw.match(/iBlock device:\s*(\S+)/);
    const udevPath = raw.match(/UDEV PATH:\s*(\S+)/);
    const readonly = raw.match(/readonly:\s*([01])/);
    const exclusive = raw.match(/exclusive:\s*([01])/);
    const major = raw.match(/Major:\s*(\d+)/);
    const minor = raw.match(/Minor:\s*(\d+)/);
    const claimed = raw.match(/CLAIMED:\s*(\S+)/);

    if (!readonly || !major || !minor) {
      throw new Error(`Invalid IBLOCK info format: ${raw}`);
    }

    return {
      device: device?.[1] ?? null,
      udevPath: udevPath?.[1] ?? null,
      readonly: readonly[1] === "1",
      exclusive: exclusive ? exclusive[1] === "1" : null,
      major: Number(major[1]),
      minor: Number(minor[1]),
      claimed: claimed?.[1] ?? null,
    };
  }
};

export { BlockStorage };
