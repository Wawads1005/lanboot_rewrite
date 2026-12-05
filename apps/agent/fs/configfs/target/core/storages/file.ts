import {
  Storage,
  type StorageConstructor,
  type StorageInfo,
} from "@/fs/configfs/target/core/storages/storage";
import { SbcAttributes } from "@/fs/configfs/target/core/storages/attributes/sbc";

interface FileStorageInfo extends StorageInfo {
  id: number;
  file: string;
  size: bigint;
  mode: "Buffered-WCE" | "O_DSYNC";
  asyncIo: boolean;
}

const FileStorage: StorageConstructor<FileStorageInfo> = class extends Storage<FileStorageInfo> {
  readonly attributes = new SbcAttributes(this.fs, this.pathname);

  protected parseStorageInfo(
    raw: string,
  ): Omit<FileStorageInfo, keyof StorageInfo> {
    const id = raw.match(/TCM FILEIO ID:\s*(\d+)/);
    const file = raw.match(/File:\s*(.*?)\s+Size:/);
    const size = raw.match(/Size:\s*(\d+)/);
    const mode = raw.match(/Mode:\s*(Buffered-WCE|O_DSYNC)/);
    const asyncIo = raw.match(/Async:\s*([01])/);

    if (!id || !file || !size || !mode || !asyncIo) {
      throw new Error(`Invalid FILEIO info format: ${raw}`);
    }

    return {
      id: Number(id[1]),
      file: file[1]!,
      size: BigInt(size[1]!),
      mode: mode[1] as FileStorageInfo["mode"],
      asyncIo: asyncIo[1] === "1",
    };
  }
};

export { FileStorage };
