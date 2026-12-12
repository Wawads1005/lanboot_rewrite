import { BlockDevice } from "@/fs/sysfs/blockdevices/blockdevice";
import path from "node:path";

class PartitionBlockDevice extends BlockDevice {
  async start() {
    const raw = await this.fs.readFile(path.join(this.pathname, "start"));

    return BigInt(raw);
  }

  async number() {
    const raw = await this.fs.readFile(path.join(this.pathname, "partition"));

    return Number(raw);
  }
}

export { PartitionBlockDevice };
