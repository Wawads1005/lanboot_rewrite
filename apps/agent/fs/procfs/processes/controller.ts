import type { KernelFs } from "@/fs/kernel";
import { Process, type ProcessId } from "@/fs/procfs/processes/process";

class ProcessController {
  constructor(private readonly fs: KernelFs) {}

  get self() {
    return new Process(this.fs, "self");
  }

  async findMany() {
    const entries = await this.fs.readdir(".");
    const proccesses = entries.filter(
      (entry) => entry.node === "DIRECTORY" && /^\d+$/.test(entry.name),
    );

    return proccesses.map(
      (process) => new Process(this.fs, Number(process.name)),
    );
  }

  async findOne(pid: ProcessId) {
    try {
      const foundProcess = await this.fs.lstat(`${pid}`);

      if (foundProcess.node !== "DIRECTORY") {
        return null;
      }

      const process = new Process(this.fs, pid);

      return process;
    } catch (error) {
      return null;
    }
  }
}

export { ProcessController };
