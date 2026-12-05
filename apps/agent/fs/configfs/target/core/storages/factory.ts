import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import type {
  Storage,
  StorageConstructor,
} from "@/fs/configfs/target/core/storages/storage";
import { BlockStorage } from "@/fs/configfs/target/core/storages/block";
import { FileStorage } from "@/fs/configfs/target/core/storages/file";
import { PscsiStorage } from "@/fs/configfs/target/core/storages/pscsi";
import { RamdiskStorage } from "@/fs/configfs/target/core/storages/ramdisk";

const pluginsRegex = /^(iblock|fileio|pscsi|rd_mcp|rd_dr)_\d+$/;

const storageConstructors = new Map<string, StorageConstructor>([
  ["iblock", BlockStorage],
  ["fileio", FileStorage],
  ["pscsi", PscsiStorage],
  ["rd_mcp", RamdiskStorage],
  ["rd_dr", RamdiskStorage],
]);

function createStorage(fs: KernelFs, pathname: string): Storage | null {
  const id = path.basename(path.dirname(pathname));
  const core = path.dirname(path.dirname(pathname));
  const name = path.basename(pathname);

  const matchPlugin = id.match(pluginsRegex);

  if (!matchPlugin) {
    return null;
  }

  const [pluginId, plugin] = matchPlugin;

  if (!plugin) {
    return null;
  }

  const StorageFactory = storageConstructors.get(plugin);

  if (!StorageFactory) {
    return null;
  }

  return new StorageFactory(fs, core, plugin, pluginId, name);
}

export { createStorage };
