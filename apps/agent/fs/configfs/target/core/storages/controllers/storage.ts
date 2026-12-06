import type { KernelFs } from "@/fs/kernel";
import type {
  Storage,
  StorageConstructor,
  StorageInfo,
} from "@/fs/configfs/target/core/storages/storage";
import path from "node:path";
import { toKernelFsError } from "@/fs/kernel/errors";
import { transaction } from "@/lib/utils";

interface StorageEntry {
  name: string;
  hostBusAdapter: string;
}

interface StorageInput {
  name: string;
}

abstract class StorageController<
  TStorageInfo extends StorageInfo = StorageInfo,
  TStorage extends Storage = Storage<TStorageInfo>,
  TStorageInput extends StorageInput = StorageInput,
> {
  protected abstract readonly Constructor: StorageConstructor<
    TStorageInfo,
    TStorage
  >;

  constructor(
    protected readonly fs: KernelFs,
    protected readonly core: string,
    readonly plugin: string,
  ) {}

  get pathname() {
    return this.core;
  }

  get pluginRegex() {
    return new RegExp(`^${this.plugin}_\\d+$`);
  }

  protected async storageEntries(): Promise<StorageEntry[]> {
    const entries = await this.fs.readdir(this.pathname);
    const storageEntries: StorageEntry[] = [];

    for (const entry of entries) {
      if (entry.node !== "DIRECTORY") {
        continue;
      }

      const matchPlugin = entry.name.match(this.pluginRegex);

      if (!matchPlugin) {
        continue;
      }

      const [hostBusAdapter] = matchPlugin;

      const infoEntries = await this.fs.readdir(
        path.join(this.pathname, entry.name),
      );

      for (const infoEntry of infoEntries) {
        if (infoEntry.node !== "DIRECTORY") {
          continue;
        }

        const storageEntry: StorageEntry = {
          hostBusAdapter,
          name: infoEntry.name,
        };

        storageEntries.push(storageEntry);
      }
    }

    return storageEntries;
  }

  protected async nextHostBusAdapter(): Promise<string> {
    const entries = await this.fs.readdir(this.pathname);
    const indexes: number[] = [];

    for (const entry of entries) {
      if (entry.node !== "DIRECTORY") {
        continue;
      }

      const matchPlugin = entry.name.match(
        /^(?:iblock|fileio|pscsi|rd_mcp|rd_dr)_(\d+)$/,
      );

      if (!matchPlugin) {
        continue;
      }

      const [_, idx] = matchPlugin;

      indexes.push(Number(idx));
    }

    const nextIndex = indexes.length > 0 ? Math.max(...indexes) + 1 : 0;

    return `${this.plugin}_${nextIndex}`;
  }

  protected async provision(name: string, control: string): Promise<TStorage> {
    const storageEntries = await this.storageEntries();
    const storageEntry = storageEntries.find(
      (storageEntry) => storageEntry.name === name,
    );

    if (storageEntry) {
      throw toKernelFsError("mkdir", "EEXIST");
    }

    const hostBusAdapter = await this.nextHostBusAdapter();

    const storage = await transaction(async (undo) => {
      const candidate = new this.Constructor(
        this.fs,
        this.pathname,
        this.plugin,
        hostBusAdapter,
        name,
      );

      const pathname = path.join(this.pathname, candidate.hostBusAdapter);

      await this.fs.mkdir(pathname);
      undo(() => this.fs.rmdir(pathname));

      await this.fs.mkdir(candidate.pathname);
      undo(() => this.fs.rmdir(candidate.pathname));

      await this.fs.writeFile(
        path.join(candidate.pathname, "control"),
        control,
      );
      await this.fs.writeFile(path.join(candidate.pathname, "enable"), "1");

      return candidate;
    });

    return storage;
  }

  async findMany(): Promise<TStorage[]> {
    const storageEntries = await this.storageEntries();

    const storages = storageEntries.map(
      (storageEntry) =>
        new this.Constructor(
          this.fs,
          this.pathname,
          this.plugin,
          storageEntry.hostBusAdapter,
          storageEntry.name,
        ),
    );

    return storages;
  }

  async findOne(name: string): Promise<TStorage | null> {
    const storageEntries = await this.storageEntries();
    const storageEntry = storageEntries.find(
      (storageEntry) => storageEntry.name === name,
    );

    if (!storageEntry) {
      return null;
    }

    const storage = new this.Constructor(
      this.fs,
      this.pathname,
      this.plugin,
      storageEntry.hostBusAdapter,
      storageEntry.name,
    );

    return storage;
  }

  async delete(name: string) {
    const storageEntries = await this.storageEntries();
    const storageEntry = storageEntries.find(
      (storageEntry) => storageEntry.name === name,
    );

    if (!storageEntry) {
      throw toKernelFsError("rmdir", "ENOENT");
    }

    const hostBusAdapter = path.join(
      this.pathname,
      storageEntry.hostBusAdapter,
    );
    const pathname = path.join(hostBusAdapter, storageEntry.name);

    await this.fs.rmdir(pathname);
    await this.fs.rmdir(hostBusAdapter);
  }

  abstract create(input: TStorageInput): Promise<TStorage>;
}

export type { StorageInput };
export { StorageController };
