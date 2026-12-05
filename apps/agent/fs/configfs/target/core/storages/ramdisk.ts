import {
  Storage,
  type StorageConstructor,
  type StorageInfo,
} from "@/fs/configfs/target/core/storages/storage";
import { SbcAttributes } from "@/fs/configfs/target/core/storages/attributes/sbc";

interface RamdiskStorageInfo extends StorageInfo {
  id: number;
  makeup: "rd_mcp" | "rd_direct";
  allocatedPages: number;
  pageSize: number;
  scatterGatherTableCount: number;
  nullIo: boolean | null;
  dummy: boolean | null;
}

const RamdiskStorage: StorageConstructor = class extends Storage<RamdiskStorageInfo> {
  readonly attributes = new SbcAttributes(this.fs, this.pathname);

  protected parseStorageInfo(
    raw: string,
  ): Omit<RamdiskStorageInfo, keyof StorageInfo> {
    const id = raw.match(/(?:TCM|LIO) RamDisk ID:\s*(\d+)/);
    const makeup = raw.match(/RamDisk Makeup:\s*(rd_mcp|rd_direct)/);
    const pages = raw.match(/PAGES\/PAGE_SIZE:\s*(\d+)\*(\d+)/);
    const scatterGatherTableCount = raw.match(/SG_table_count:\s*(\d+)/);
    const nullIo = raw.match(/nullio:\s*([01])/);
    const dummy = raw.match(/dummy:\s*([01])/);

    if (!id || !makeup || !pages || !scatterGatherTableCount) {
      throw new Error(`Invalid RAMDISK info format: ${raw}`);
    }

    return {
      id: Number(id[1]),
      makeup: makeup[1] as RamdiskStorageInfo["makeup"],
      allocatedPages: Number(pages[1]),
      pageSize: Number(pages[2]),
      scatterGatherTableCount: Number(scatterGatherTableCount[1]),
      nullIo: nullIo ? nullIo[1] === "1" : null,
      dummy: dummy ? dummy[1] === "1" : null,
    };
  }
};

export { RamdiskStorage };
