import path from "node:path";

import { StorageAttributes } from "@/fs/configfs/target/core/storages/attributes/attribute";

class PassthroughAttributes extends StorageAttributes {
  /** Reads the hardware protection type. */
  async hwPiProtType(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_pi_prot_type");
    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads the hardware block size. */
  async hwBlockSize(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_block_size");
    const raw = await this.fs.readFile(pathname);

    return Number(raw);
  }

  /** Reads the hardware maximum sectors. */
  async hwMaxSectors(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_max_sectors");
    const raw = await this.fs.readFile(pathname);

    return Number(raw);
  }

  /** Reads the hardware queue depth. */
  async hwQueueDepth(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_queue_depth");
    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads whether persistent reservation emulation is enabled. */
  async emulatePr(): Promise<boolean>;
  /** Updates persistent reservation emulation. */
  async emulatePr(value: boolean): Promise<void>;
  async emulatePr(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_pr");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether ALUA is supported. */
  async aluaSupport(): Promise<boolean>;
  /** Updates ALUA support. */
  async aluaSupport(value: boolean): Promise<void>;
  async aluaSupport(value?: boolean) {
    const pathname = path.join(this.pathname, "alua_support");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether persistent group reservations are supported. */
  async pgrSupport(): Promise<boolean>;
  /** Updates persistent group reservation support. */
  async pgrSupport(value: boolean): Promise<void>;
  async pgrSupport(value?: boolean) {
    const pathname = path.join(this.pathname, "pgr_support");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads the command submission type. */
  async submitType(): Promise<number>;
  /** Updates the command submission type. */
  async submitType(value: number): Promise<void>;
  async submitType(value?: number) {
    const pathname = path.join(this.pathname, "submit_type");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }
}

export { PassthroughAttributes };
