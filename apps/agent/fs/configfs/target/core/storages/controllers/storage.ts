import type { KernelFs } from "@/fs/kernel";
import type {
  Storage,
  StorageConstructor,
  StorageInfo,
} from "@/fs/configfs/target/core/storages/storage";
import path from "node:path";

abstract class StorageController<
  TStorageInfo extends StorageInfo = StorageInfo,
  TStorage extends Storage = Storage<TStorageInfo>,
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

  async findMany(): Promise<TStorage[]> {
    const entries = await this.fs.readdir(this.pathname);
    const storages: TStorage[] = [];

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

      const nameEntry = infoEntries.find(
        (entry) => entry.node === "DIRECTORY" && !entry.name.startsWith("hba_"),
      );

      if (!nameEntry) {
        continue;
      }

      const storage = new this.Constructor(
        this.fs,
        this.pathname,
        this.plugin,
        hostBusAdapter,
        nameEntry.name,
      );

      storages.push(storage);
    }

    return storages;
  }

  async findOne(name: string): Promise<TStorage | null> {
    const entries = await this.fs.readdir(this.pathname);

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

      const nameEntry = infoEntries.find(
        (entry) =>
          entry.node === "DIRECTORY" &&
          !entry.name.startsWith("hba_") &&
          entry.name === name,
      );

      if (!nameEntry) {
        continue;
      }

      const storage = new this.Constructor(
        this.fs,
        this.pathname,
        this.plugin,
        hostBusAdapter,
        nameEntry.name,
      );

      return storage;
    }

    return null;
  }
}

export { StorageController };
