import path from "node:path";
import type { KernelFs } from "@/fs/kernel";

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

abstract class BlockDevice {
  constructor(
    protected readonly fs: KernelFs,
    protected readonly block: string,
    readonly name: string,
  ) {}

  get pathname() {
    return path.join(this.block, this.name);
  }

  async alignmentOffset() {
    const raw = await this.fs.readFile(
      path.join(this.pathname, "alignment_offset"),
    );

    return Number(raw);
  }

  async capability() {
    const raw = await this.fs.readFile(path.join(this.pathname, "capability"));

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

  async diskSeq() {
    const raw = await this.fs.readFile(path.join(this.pathname, "diskseq"));

    return Number(raw);
  }

  async hidden() {
    const raw = await this.fs.readFile(path.join(this.pathname, "hidden"));

    return Number(raw) === 1;
  }

  async removable() {
    const raw = await this.fs.readFile(path.join(this.pathname, "removable"));

    return Number(raw) === 1;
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
