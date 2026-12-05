import path from "node:path";

import type { KernelFs } from "@/fs/kernel";

class StorageWwn {
  constructor(
    private readonly fs: KernelFs,
    private readonly storage: string,
  ) {}

  get pathname() {
    return path.join(this.storage, "wwn");
  }

  /** Reads the company ID. */
  async companyId(): Promise<number>;
  /** Updates the company ID. Must be a valid 24-bit integer. */
  async companyId(value: number): Promise<void>;
  async companyId(value?: number) {
    const pathname = path.join(this.pathname, "company_id");

    if (typeof value !== "undefined") {
      if (!Number.isInteger(value) || value < 0 || value > 0xffffff) {
        throw new RangeError("Company ID must be a 24-bit integer.");
      }

      return await this.fs.writeFile(pathname, `0x${value.toString(16)}`);
    }

    const raw = await this.fs.readFile(pathname);
    return parseInt(raw, 16);
  }

  /** Reads the product ID. */
  async productId(): Promise<string>;
  /** Updates the product ID. */
  async productId(value: string): Promise<void>;
  async productId(value?: string) {
    const pathname = path.join(this.pathname, "product_id");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value);
    }

    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads the revision. */
  async revision(): Promise<string>;
  /** Updates the revision. */
  async revision(value: string): Promise<void>;
  async revision(value?: string) {
    const pathname = path.join(this.pathname, "revision");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value);
    }

    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads the vendor ID. */
  async vendorId(): Promise<string>;
  /** Updates the vendor ID. */
  async vendorId(value: string): Promise<void>;
  async vendorId(value?: string) {
    const pathname = path.join(this.pathname, "vendor_id");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value);
    }

    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads the VPD unit serial. */
  async vpdUnitSerial(): Promise<string>;
  /** Updates the VPD unit serial. */
  async vpdUnitSerial(value: string): Promise<void>;
  async vpdUnitSerial(value?: string) {
    const pathname = path.join(this.pathname, "vpd_unit_serial");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value);
    }

    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads the VPD protocol identifier. */
  async vpdProtocolIdentifier(): Promise<string> {
    const pathname = path.join(this.pathname, "vpd_protocol_identifier");
    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads the VPD logical unit association. */
  async vpdAssocLogicalUnit(): Promise<string> {
    const pathname = path.join(this.pathname, "vpd_assoc_logical_unit");
    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads the VPD target port association. */
  async vpdAssocTargetPort(): Promise<string> {
    const pathname = path.join(this.pathname, "vpd_assoc_target_port");
    const raw = await this.fs.readFile(pathname);
    return raw;
  }

  /** Reads the VPD SCSI target device association. */
  async vpdAssocScsiTargetDevice(): Promise<string> {
    const pathname = path.join(this.pathname, "vpd_assoc_scsi_target_device");
    const raw = await this.fs.readFile(pathname);
    return raw;
  }
}

export { StorageWwn };
