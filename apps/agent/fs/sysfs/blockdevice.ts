import path from "node:path";
import type { KernelFs } from "@/fs/kernel";

class BlockDeviceController {
  constructor(private readonly fs: KernelFs) {}

  get pathname() {
    return "block";
  }

  async findMany() {
    const entries = await this.fs.readdir(this.pathname);

    const blockDevices: BlockDevice[] = [];

    for await (const entry of entries) {
      const pathname = path.join(this.pathname, entry.name);
      const isScsi = await this.fs.exists(path.join(pathname, "device"));

      if (isScsi) {
        const scsiBlockDevice = new ScsiBlockDevice(
          this.fs,
          this.pathname,
          entry.name,
        );

        blockDevices.push(scsiBlockDevice);
        continue;
      }

      const isLoop =
        (await this.fs.exists(path.join(pathname, "loop"))) ||
        entry.name.startsWith("loop");

      if (isLoop) {
        const loopBlockDevice = new LoopBlockDevice(
          this.fs,
          this.pathname,
          entry.name,
        );

        blockDevices.push(loopBlockDevice);
        continue;
      }
    }

    return blockDevices;
  }
}

interface BlockDeviceId {
  major: number;
  minor: number;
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
    const [major = 0, minor = 0] = raw.split(":", 2).map(Number);

    return { major, minor };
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

enum ScsiDevice {
  DirectAccess = 0,
  SequentialAccess = 1,
  WriteOnce = 4,
  CdDvd = 5,
  OpticalMemory = 7,
  MediumChanger = 8,
  EnclosureServices = 13,
  SimplifiedDirectAccess = 14,
  Unknown = 31,
}

class ScsiBlockDevice extends BlockDevice {
  get device() {
    return path.join(this.pathname, "device");
  }

  async model() {
    const raw = await this.fs.readFile(path.join(this.device, "model"));

    return raw;
  }

  async rev() {
    const raw = await this.fs.readFile(path.join(this.device, "rev"));

    return raw;
  }

  async state() {
    const raw = await this.fs.readFile(path.join(this.device, "state"));

    return raw;
  }

  async type() {
    const raw = await this.fs.readFile(path.join(this.device, "type"));

    return Number(raw) as ScsiDevice;
  }

  async vendor() {
    const raw = await this.fs.readFile(path.join(this.device, "vendor"));

    return raw;
  }

  async wwid() {
    const raw = await this.fs.readFile(path.join(this.device, "wwid"));

    return raw;
  }
}

class LoopBlockDevice extends BlockDevice {
  get loop() {
    return path.join(this.pathname, "loop");
  }

  async backingFile() {
    const pathname = path.join(this.loop, "backing_file");
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return raw;
  }

  async autoClear() {
    const pathname = path.join(this.loop, "autoclear");
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  async offset() {
    const pathname = path.join(this.loop, "offset");
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }

  async sizeLimit() {
    const pathname = path.join(this.loop, "sizelimit");
    const hasBackingFile = await this.fs.exists(pathname);

    if (!hasBackingFile) {
      return null;
    }

    const raw = await this.fs.readFile(pathname);

    return BigInt(raw);
  }
}

export {
  BlockDeviceController,
  BlockDevice,
  ScsiDevice,
  ScsiBlockDevice,
  LoopBlockDevice,
};
export type { BlockDeviceId };
