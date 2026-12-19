import type { KernelFs } from "@/fs/kernel";
import path from "node:path";

class Power {
  constructor(
    private readonly fs: KernelFs,
    private readonly device: string,
  ) {}

  get pathname() {
    return path.join(this.device, "power");
  }

  async asynchronous() {
    const pathname = path.join(this.pathname, "async");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }

  async runtimeActiveKids() {
    const pathname = path.join(this.pathname, "runtime_active_kids");

    const content = await this.fs.readFile(pathname);

    return Number(content);
  }

  async runtimeActiveTime() {
    const pathname = path.join(this.pathname, "runtime_active_time");

    const content = await this.fs.readFile(pathname);

    return Number(content);
  }

  async runtimeEnabled() {
    const pathname = path.join(this.pathname, "runtime_enabled");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }

  async runtimeStatus() {
    const pathname = path.join(this.pathname, "runtime_status");

    const raw = await this.fs.readFile(pathname);

    return raw.trim();
  }

  async runtimeSuspendedTime() {
    const pathname = path.join(this.pathname, "runtime_suspended_time");

    const raw = await this.fs.readFile(pathname);

    return Number(raw);
  }

  async runtimeUsage() {
    const pathname = path.join(this.pathname, "runtime_usage");

    const raw = await this.fs.readFile(pathname);

    return Number(raw);
  }
}

export { Power };
