import path from "node:path";

import { Queue } from "@/fs/sysfs/blockdevices/queue";
import { Device, type DeviceInput } from "@/fs/sysfs/devices/device";

interface BlockDeviceId {
  major: number;
  minor: number;
}

function toBlockDeviceId(raw: string) {
  const [major = 0, minor = 0] = raw.split(":", 2).map(Number);
  const blockDeviceId: BlockDeviceId = {
    major,
    minor,
  };

  return blockDeviceId;
}

class BlockDevice extends Device {
  readonly queue: Queue;

  constructor(...input: DeviceInput) {
    super(...input);

    this.queue = new Queue(this.fs, this.pathname);
  }

  async alignmentOffset() {
    const raw = await this.fs.readFile(
      path.join(this.pathname, "alignment_offset"),
    );

    return Number(raw);
  }

  async dev(): Promise<BlockDeviceId> {
    const raw = await this.fs.readFile(path.join(this.pathname, "dev"));

    return toBlockDeviceId(raw);
  }

  async discardAlignment() {
    const raw = await this.fs.readFile(
      path.join(this.pathname, "discard_alignment"),
    );

    return Number(raw);
  }

  async readOnly() {
    const raw = await this.fs.readFile(path.join(this.pathname, "ro"));

    return Number(raw) === 1;
  }

  async size() {
    const raw = await this.fs.readFile(path.join(this.pathname, "size"));

    return BigInt(raw);
  }
}

export { BlockDevice, toBlockDeviceId };
export type { BlockDeviceId };
