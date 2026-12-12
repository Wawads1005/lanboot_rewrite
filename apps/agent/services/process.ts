import type { MountInfo } from "@/fs/procfs/processes/process";
import type { ServiceImpl } from "@connectrpc/connect";
import type {
  MountInfo as IMountInfo,
  ProcessService,
} from "@lanboot/services";

import { ProcFs } from "@/fs/procfs";
import { serializeBlockDeviceId } from "@/services/storage";

async function serializeMountInfos(
  mountInfos: MountInfo[],
): Promise<IMountInfo[]> {
  const resolved: IMountInfo[] = [];

  for (const mountInfo of mountInfos) {
    const info: IMountInfo = {
      $typeName: "lanboot.process.v1.MountInfo",
      ...mountInfo,
      blockDeviceId: serializeBlockDeviceId(mountInfo.blockDeviceId),
    };

    resolved.push(info);
  }

  return resolved;
}

class Process implements ServiceImpl<typeof ProcessService> {
  async getMountInfos() {
    const procFs = ProcFs.open();
    const mountInfos = await procFs.process.self.mountInfos();

    return { mountInfos: await serializeMountInfos(mountInfos) };
  }
}

export { Process };
