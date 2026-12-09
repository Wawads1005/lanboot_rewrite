import type { $ } from "zx";
import type { LVMLog } from "@/lvm/types";

abstract class LVMController<T> {
  constructor(protected readonly subprocess: $) {}

  get options() {
    return [
      "--reportformat",
      "json_std",
      "--units",
      "b",
      "--nosuffix",
      "--foreign",
    ];
  }

  abstract findMany(): Promise<T[]>;
  abstract findOne(name: string): Promise<T>;
}

class LVMError extends Error {
  constructor(logs: LVMLog[]) {
    const errors = logs.filter((log) => log.log_type === "error");
    const message = errors.map((error) => error.log_message).join(", ");

    super(message);
  }
}

export { LVMController, LVMError };
