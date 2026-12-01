import fs from "node:fs";
import path from "node:path";
import os from "node:os";

import {
  type KernelFs,
  type KernelFsEntry,
  type KernelFsNode,
  type KernelFsStats,
} from "@/fs/kernel";
import { KernelFsError, toKernelFsError } from "@/fs/kernel/errors";

interface ToKernelFsNodeInput {
  isDirectory(): boolean;
  isFile(): boolean;
  isSymbolicLink(): boolean;
}

function toKernelFsNode(input: ToKernelFsNodeInput): KernelFsNode {
  return input.isFile()
    ? "FILE"
    : input.isDirectory()
      ? "DIRECTORY"
      : input.isSymbolicLink()
        ? "SYMLINK"
        : "UNSPECIFIED";
}

interface ToKernelFsEntryInput extends ToKernelFsNodeInput {
  name: string;
}

function toKernelFsEntry(input: ToKernelFsEntryInput): KernelFsEntry {
  return {
    node: toKernelFsNode(input),
    name: input.name,
  };
}

class NodeKernelFs implements KernelFs {
  constructor(readonly root: string) {
    this.root = path.resolve(root);
  }

  private async tryCatch<T>(
    action: string,
    pathname: string,
    cb: (absolute: string) => Promise<T>,
  ): Promise<T> {
    try {
      const absolute = this.absolute(pathname);
      const data = await cb(absolute);

      return data;
    } catch (error) {
      if (error instanceof KernelFsError) {
        throw error;
      }

      if (error instanceof Error) {
        if ("code" in error && typeof error.code === "string") {
          throw toKernelFsError(action, error.code, { cause: error });
        }
      }

      throw toKernelFsError(action, "UNSPECIFIED", { cause: error });
    }
  }

  private absolute(pathname: string): string {
    const absolute = path.resolve(this.root, pathname);
    const relative = path.relative(this.root, absolute);

    if (
      relative === ".." ||
      relative.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relative)
    ) {
      throw toKernelFsError("absolute", "EINVAL");
    }

    return absolute;
  }

  async readdir(pathname: string): Promise<KernelFsEntry[]> {
    return await this.tryCatch("readdir", pathname, async (absolute) => {
      const dirents = await fs.promises.readdir(absolute, {
        withFileTypes: true,
      });

      return dirents.map(toKernelFsEntry);
    });
  }

  async mkdir(pathname: string): Promise<void> {
    return await this.tryCatch(
      "mkdir",
      pathname,
      async (absolute) => await fs.promises.mkdir(absolute),
    );
  }

  async rmdir(pathname: string): Promise<void> {
    return await this.tryCatch(
      "rmdir",
      pathname,
      async (absolute) => await fs.promises.rmdir(absolute),
    );
  }

  async readFile(pathname: string): Promise<string> {
    return await this.tryCatch("readFile", pathname, async (absolute) => {
      const content = await fs.promises.readFile(absolute, "utf-8");

      return content.endsWith(os.EOL) ? content.slice(0, -1) : content;
    });
  }

  async writeFile(pathname: string, content: string): Promise<void> {
    return await this.tryCatch(
      "writeFile",
      pathname,
      async (absolute) =>
        await fs.promises.writeFile(
          absolute,
          content.endsWith(os.EOL) ? content.slice(0, -1) : content,
        ),
    );
  }

  async symlink(pathname: string, target: string): Promise<void> {
    return await this.tryCatch(
      "symlink",
      pathname,
      async (absolute) =>
        await fs.promises.symlink(this.absolute(target), absolute),
    );
  }

  async unlink(pathname: string): Promise<void> {
    return await this.tryCatch(
      "unlink",
      pathname,
      async (absolute) => await fs.promises.unlink(absolute),
    );
  }

  async readlink(pathname: string): Promise<string> {
    return await this.tryCatch("readlink", pathname, async (absolute) => {
      const target = await fs.promises.readlink(absolute);
      const resolved = path.resolve(path.dirname(absolute), target);

      return path.relative(this.root, resolved);
    });
  }

  async exists(pathname: string): Promise<boolean> {
    return await this.tryCatch("exists", pathname, async (absolute) => {
      try {
        await fs.promises.lstat(absolute);

        return true;
      } catch (error) {
        if (error instanceof Error) {
          if ("code" in error && error.code === "ENOENT") {
            return false;
          }
        }

        throw error;
      }
    });
  }

  async lstat(pathname: string): Promise<KernelFsStats> {
    return await this.tryCatch("lstat", pathname, async (absolute) => {
      const stats = await fs.promises.lstat(absolute);

      return {
        node: toKernelFsNode(stats),
        mode: stats.mode,
      };
    });
  }
}

export { NodeKernelFs };
