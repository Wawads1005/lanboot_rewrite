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

  static async getSubsystems(fs: KernelFs, pathname: string) {
    const target = await fs.readlink(pathname);
    const [root = "devices", ...devices] = target.split(path.sep);
    const subsystems: string[] = [];

    for (const [i] of devices.entries()) {
      const pathname = path.join(root, ...devices.slice(0, i + 1));
      const subsystem = path.join(path.join(pathname, "subsystem"));

      const hasSubsystem = await fs.exists(subsystem);

      if (!hasSubsystem) {
        continue;
      }

      const target = await fs.readlink(subsystem);
      const device = path.basename(target);

      subsystems.push(device);
    }

    return subsystems;
  }
}

export { BlockDevice, toBlockDeviceId };
export type { BlockDeviceId };
