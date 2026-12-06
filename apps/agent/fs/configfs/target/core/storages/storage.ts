import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import { StorageWwn } from "@/fs/configfs/target/core/storages/wwn";
import { StoragePersistentReservation } from "@/fs/configfs/target/core/storages/persistent-reservation";
import type { StorageAttributes } from "@/fs/configfs/target/core/storages/attributes/attribute";

type StorageConstructorInput = [
  fs: KernelFs,
  core: string,
  plugin: string,
  hostBusAdapter: string,
  name: string,
];

interface StorageInfo {
  status: string;
  maxQueueDepth: number;
  sectorSize: number;
  hardwareMaxSectors: number;
}

interface StorageConstructor<
  TStorageInfo extends StorageInfo = StorageInfo,
  TStorage extends Storage = Storage<TStorageInfo>,
> {
  new (...input: StorageConstructorInput): TStorage;
}

abstract class Storage<TInfo extends StorageInfo = StorageInfo> {
  abstract readonly attributes: StorageAttributes;
  protected readonly fs: KernelFs;
  protected readonly core: string;
  readonly plugin: string;
  readonly hostBusAdapter: string;
  readonly name: string;
  readonly wwn: StorageWwn;
  readonly persistentReservation: StoragePersistentReservation;

  constructor(
    ...[fs, core, plugin, hostBusAdapter, name]: StorageConstructorInput
  ) {
    this.fs = fs;
    this.core = core;
    this.plugin = plugin;
    this.hostBusAdapter = hostBusAdapter;
    this.name = name;
    this.wwn = new StorageWwn(this.fs, this.pathname);
    this.persistentReservation = new StoragePersistentReservation(
      this.fs,
      this.pathname,
    );
  }

  get pathname() {
    return path.join(this.core, this.hostBusAdapter, this.name);
  }

  /** Check if the storage is enabled. */
  async enable(): Promise<boolean>;
  /** Enables the storage. */
  async enable(enable?: true): Promise<void>;
  async enable(enable?: true) {
    const pathname = path.join(this.pathname, "enable");
    const raw = await this.fs.readFile(pathname);
    const isEnabled = Number(raw) === 1;

    if (typeof enable !== "undefined") {
      if (isEnabled) {
        return;
      }

      return await this.fs.writeFile(pathname, "1");
    }

    return isEnabled;
  }

  /** Reads the storage alias. */
  async alias(): Promise<string>;
  /** Update the storage alias. */
  async alias(alias: string): Promise<void>;
  async alias(alias?: string) {
    const pathname = path.join(this.pathname, "alias");

    if (typeof alias !== "undefined") {
      return await this.fs.writeFile(pathname, alias);
    }

    const raw = await this.fs.readFile(pathname);

    return raw.length ? raw : null;
  }

  /** Reads the underlying blockdevice. */
  async udevPath(): Promise<string | null>;
  /** Update the underlying blockdevice. */
  async udevPath(device: string): Promise<void>;
  async udevPath(device?: string) {
    const pathname = path.join(this.pathname, "udev_path");

    if (typeof device !== "undefined") {
      return await this.fs.writeFile(pathname, device);
    }

    const raw = await this.fs.readFile(pathname);

    return raw.length ? raw : null;
  }

  protected parseInfo(raw: string): StorageInfo {
    const status = raw.match(/Status:\s*(\S+)/);
    const maxQueueDepth = raw.match(/Max Queue Depth:\s*(\d+)/);
    const sectorSize = raw.match(/SectorSize:\s*(\d+)/);
    const hardwareMaxSectors = raw.match(/HwMaxSectors:\s*(\d+)/);

    if (!status || !maxQueueDepth || !sectorSize || !hardwareMaxSectors) {
      throw new Error(`Invalid storage info format: ${raw}`);
    }

    return {
      status: status[1]!,
      maxQueueDepth: Number(maxQueueDepth[1]),
      sectorSize: Number(sectorSize[1]),
      hardwareMaxSectors: Number(hardwareMaxSectors[1]),
    };
  }

  protected abstract parseStorageInfo(
    raw: string,
  ): Omit<TInfo, keyof StorageInfo>;

  async info(): Promise<TInfo> {
    const pathname = path.join(this.pathname, "info");
    const raw = await this.fs.readFile(pathname);
    const info = this.parseInfo(raw);
    const storageInfo = this.parseStorageInfo(raw);

    return {
      ...info,
      ...storageInfo,
    } as TInfo;
  }
}

export { Storage };
export type { StorageInfo, StorageConstructor };
