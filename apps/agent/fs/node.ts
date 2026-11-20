import fs from "node:fs";
import path from "node:path";
import os from "node:os";

import {
  KernelFs,
  KernelFsEntry,
  KernelFsNode,
  KernelFsStats,
} from "@/fs/kernel";

interface ToFsNodeInput {
  isDirectory(): boolean;
  isFile(): boolean;
  isSymbolicLink(): boolean;
}

function toFsNode(input: ToFsNodeInput): KernelFsNode {
  return input.isFile()
    ? "FILE"
    : input.isDirectory()
      ? "DIRECTORY"
      : input.isSymbolicLink()
        ? "SYMLINK"
        : "UNSPECIFIED";
}

interface ToFsEntryInput extends ToFsNodeInput {
  name: string;
}

function toFsEntry(input: ToFsEntryInput): KernelFsEntry {
  return {
    node: toFsNode(input),
    name: input.name,
  };
}

class NodeFs implements KernelFs {
  constructor(readonly root: string) {
    this.root = path.resolve(root);
  }

  private absolute(pathname: string): string {
    const absolute = path.resolve(this.root, pathname);
    const relative = path.relative(this.root, absolute);

    if (
      relative === ".." ||
      relative.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relative)
    ) {
      throw new Error(`Path escapes filesystem root: ${pathname}`);
    }

    return absolute;
  }

  async readdir(pathname: string): Promise<KernelFsEntry[]> {
    const dirents = await fs.promises.readdir(this.absolute(pathname), {
      withFileTypes: true,
    });

    return dirents.map(toFsEntry);
  }

  async mkdir(pathname: string): Promise<void> {
    await fs.promises.mkdir(this.absolute(pathname));
  }

  async rmdir(pathname: string): Promise<void> {
    await fs.promises.rmdir(this.absolute(pathname));
  }

  async readFile(pathname: string): Promise<string> {
    const content = await fs.promises.readFile(
      this.absolute(pathname),
      "utf-8",
    );

    return content.endsWith(os.EOL) ? content.slice(0, -1) : content;
  }

  async writeFile(pathname: string, content: string): Promise<void> {
    console.log(content.endsWith(os.EOL));

    await fs.promises.writeFile(
      this.absolute(pathname),
      content.endsWith(os.EOL) ? content.slice(0, -1) : content,
    );
  }

  async symlink(pathname: string, target: string): Promise<void> {
    await fs.promises.symlink(this.absolute(target), this.absolute(pathname));
  }

  async unlink(pathname: string): Promise<void> {
    await fs.promises.unlink(this.absolute(pathname));
  }

  async readlink(pathname: string): Promise<string> {
    const absolute = this.absolute(pathname);
    const target = await fs.promises.readlink(absolute);

    const resolved = path.resolve(path.dirname(absolute), target);

    return path.relative(this.root, resolved);
  }

  async exists(pathname: string): Promise<boolean> {
    try {
      await fs.promises.lstat(this.absolute(pathname));

      return true;
    } catch (error) {
      if (error instanceof Error) {
        if ("code" in error && error.code === "ENOENT") {
          return false;
        }
      }

      throw error;
    }
  }

  async lstat(pathname: string): Promise<KernelFsStats> {
    const stats = await fs.promises.lstat(this.absolute(pathname));

    return {
      node: toFsNode(stats),
      mode: stats.mode,
    };
  }
}

export { NodeFs };
