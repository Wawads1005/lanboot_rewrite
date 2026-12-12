import os from "node:os";
import path from "node:path";

import type { KernelFs } from "@/fs/kernel";
import {
  toBlockDeviceId,
  type BlockDeviceId,
} from "@/fs/sysfs/blockdevices/blockdevice";

import { decodePath } from "@/lib/utils";

type ProcessId = "self" | number;

interface ControlGroup {
  hierarchy: number;
  controllers: string[];
  pathname: string;
}

interface MountInfo {
  id: number;
  parentId: number;
  blockDeviceId: BlockDeviceId;
  root: string;
  mountPoint: string;
  mountOptions: string[];
  optionalFields: string[];
  filesystem: string;
  source: string;
  superOptions: string[];
}

class Process {
  constructor(
    private readonly fs: KernelFs,
    readonly pid: ProcessId,
  ) {}

  get pathname() {
    return path.join(`${this.pid}`);
  }

  async archStatus() {
    const raw = await this.fs.readFile(path.join(this.pathname, "arch_status"));

    return raw;
  }

  async controlGroups(): Promise<ControlGroup[]> {
    const raw = await this.fs.readFile(path.join(this.pathname, "cgroup"));

    return toControlGroups(raw);
  }

  async commandLines() {
    const raw = await this.fs.readFile(path.join(this.pathname, "cmdline"));

    return raw.trim().split("\0").filter(Boolean);
  }

  async command() {
    const raw = await this.fs.readFile(path.join(this.pathname, "comm"));

    return raw;
  }

  async mountInfos(): Promise<MountInfo[]> {
    const raw = await this.fs.readFile(path.join(this.pathname, "mountinfo"));
    const mountInfos = toMountInfos(raw);

    return mountInfos;
  }
}

function toControlGroups(raw: string) {
  const lines = raw.trim().split(os.EOL);

  const controlGroups: ControlGroup[] = lines.map((line) => {
    const [hierarchy, controllers, pathname = ""] = line.split(":", 3);

    const controlGroup: ControlGroup = {
      hierarchy: Number(hierarchy),
      controllers: controllers ? controllers.split(",") : [],
      pathname,
    };

    return controlGroup;
  });

  return controlGroups;
}

function toMountInfos(raw: string) {
  const lines = raw.split(os.EOL).filter(Boolean);
  const mountInfos: MountInfo[] = [];

  for (const line of lines) {
    const fields = line.split(/\s+/);
    const separator = fields.indexOf("-");

    const [
      id,
      parentId,
      blockDeviceId = "",
      root = "",
      mountPoint = "",
      mountOptions = "",
    ] = fields;

    const [filesystem = "/", source = "/", superOptions = ""] = fields.slice(
      separator + 1,
    );

    const mountInfo: MountInfo = {
      id: Number(id),
      parentId: Number(parentId),
      blockDeviceId: toBlockDeviceId(blockDeviceId),
      root: decodePath(root),
      mountPoint: decodePath(mountPoint),
      mountOptions: mountOptions.split(","),
      optionalFields: fields.slice(6, separator),
      filesystem,
      source: decodePath(source),
      superOptions: superOptions.split(","),
    };

    mountInfos.push(mountInfo);
  }

  return mountInfos;
}

export { Process };
export type { ProcessId, MountInfo };
