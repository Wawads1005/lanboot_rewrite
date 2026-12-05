import path from "node:path";

import type { KernelFs } from "@/fs/kernel";

class StoragePersistentReservation {
  constructor(
    private readonly fs: KernelFs,
    private readonly storage: string,
  ) {}

  get pathname() {
    return path.join(this.storage, "pr");
  }

  /** Reads whether APTPL is active. */
  async aptplActive(): Promise<boolean> {
    const pathname = path.join(this.pathname, "res_aptpl_active");
    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  /** Reads the APTPL metadata. */
  async aptplMetadata(): Promise<string>;
  /** Updates the APTPL metadata. */
  async aptplMetadata(value: string): Promise<void>;
  async aptplMetadata(value?: string) {
    const pathname = path.join(this.pathname, "res_aptpl_metadata");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value);
    }

    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads whether a reservation holder exists. */
  async holder(): Promise<boolean> {
    const pathname = path.join(this.pathname, "res_holder");
    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  /** Reads whether all target ports are registered. */
  async allTargetPorts(): Promise<boolean> {
    const pathname = path.join(this.pathname, "res_pr_all_tgt_pts");
    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  /** Reads the persistent reservation generation. */
  async generation(): Promise<number> {
    const pathname = path.join(this.pathname, "res_pr_generation");
    const raw = await this.fs.readFile(pathname);

    return Number(raw);
  }

  /** Reads the reservation holder target port. */
  async holderTargetPort(): Promise<string> {
    const pathname = path.join(this.pathname, "res_pr_holder_tg_port");
    const raw = await this.fs.readFile(pathname);

    return raw;
  }

  /** Reads the registered initiator ports. */
  async registeredInitiatorPorts(): Promise<string> {
    const pathname = path.join(this.pathname, "res_pr_registered_i_pts");
    const raw = await this.fs.readFile(pathname);

    return raw;
  }

  /** Reads the persistent reservation type. */
  async reservationType(): Promise<string> {
    const pathname = path.join(this.pathname, "res_pr_type");
    const raw = await this.fs.readFile(pathname);

    return raw;
  }

  /** Reads the reservation implementation type. */
  async type(): Promise<string> {
    const pathname = path.join(this.pathname, "res_type");
    const raw = await this.fs.readFile(pathname);

    return raw;
  }
}

export { StoragePersistentReservation };
