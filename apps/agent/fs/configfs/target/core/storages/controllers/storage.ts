import type { KernelFs } from "@/fs/kernel";
import type {
  Storage,
  StorageConstructor,
  StorageInfo,
} from "@/fs/configfs/target/core/storages/storage";
import path from "node:path";

interface HBAEntry {
  name: string;
  hostBusAdapter: string;
  plugin: string;
}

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

  private async hbaEntries() {
    const entries = await this.fs.readdir(this.pathname);
    const hbaEntries: HBAEntry[] = [];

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

      const hbaEntry: HBAEntry = {
        hostBusAdapter,
        name: nameEntry.name,
        plugin: this.plugin,
      };

      hbaEntries.push(hbaEntry);
    }

    return hbaEntries;
  }

  async findMany(): Promise<TStorage[]> {
    const hbaEntries = await this.hbaEntries();

    const storages = hbaEntries.map(
      (hbaEntry) =>
        new this.Constructor(
          this.fs,
          this.pathname,
          hbaEntry.plugin,
          hbaEntry.hostBusAdapter,
          hbaEntry.name,
        ),
    );

    return storages;
  }

  async findOne(name: string): Promise<TStorage | null> {
    const hbaEntries = await this.hbaEntries();
    const hbaEntry = hbaEntries.find((hbaEntry) => hbaEntry.name === name);

    if (!hbaEntry) {
      return null;
    }

    const storage = new this.Constructor(
      this.fs,
      this.pathname,
      hbaEntry.plugin,
      hbaEntry.hostBusAdapter,
      hbaEntry.name,
    );

    return storage;
  }
}

export { StorageController };
