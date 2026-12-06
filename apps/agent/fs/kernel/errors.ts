const kernelFsErrorsMap = new Map<string, string>([
  ["ENOENT", "No such file or directory."],
  ["EBUSY", "Device or resource busy."],
  ["EINVAL", "Invalid argument."],
  ["EISDIR", "Is a directory."],
  ["ENOTDIR", "Not a directory."],
  ["EACCES", "Permission denied."],
  ["EPERM", "Operation not permitted."],
  ["ELOOP", "Too many symbolic links."],
  ["EEXIST", "File or directory already exists."],
]);

interface KernelFsErrorOptions extends ErrorOptions {}

class KernelFsError extends Error {
  constructor(
    readonly action: string,
    readonly code: string,
    options?: KernelFsErrorOptions,
  ) {
    const description =
      kernelFsErrorsMap.get(code) ?? "Unexpected error occurred.";

    super(`${action}: ${description} (${code})`, options);

    this.name = this.constructor.name;
  }
}

class NotFoundError extends KernelFsError {}
class BusyError extends KernelFsError {}
class InvalidValueError extends KernelFsError {}
class PermissionError extends KernelFsError {}
class AlreadyExistsError extends KernelFsError {}

function toKernelFsError(
  action: string,
  code: string,
  options?: KernelFsErrorOptions,
) {
  switch (code) {
    case "ENOENT":
      return new NotFoundError(action, code, options);
    case "EBUSY":
      return new BusyError(action, code, options);
    case "ENOTDIR":
    case "EISDIR":
    case "EINVAL":
      return new InvalidValueError(action, code, options);
    case "EACCES":
    case "EPERM":
      return new PermissionError(action, code, options);
    case "EEXIST": {
      return new AlreadyExistsError(action, code, options);
    }
    default:
      return new KernelFsError(action, code, options);
  }
}

export {
  toKernelFsError,
  KernelFsError,
  NotFoundError,
  BusyError,
  InvalidValueError,
  PermissionError,
  AlreadyExistsError,
};
