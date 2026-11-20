type KernelFsNode = "FILE" | "DIRECTORY" | "SYMLINK" | "UNSPECIFIED";

interface KernelFsEntry {
  node: KernelFsNode;
  name: string;
}

interface KernelFsStats {
  node: KernelFsNode;
  mode: number;
}

interface KernelFs {
  readonly root: string;

  /**
   * @param pathname relative to {@link root}
   */
  readdir(pathname: string): Promise<KernelFsEntry[]>;
  /**
   * @param pathname relative to {@link root}
   */
  mkdir(pathname: string): Promise<void>;
  /**
   * @param pathname relative to {@link root}
   */
  rmdir(pathname: string): Promise<void>;

  /**
   * Reads the content of a file at `pathname`.
   * @param pathname relative to {@link root}.
   * @returns `content`, removed one trailing EOL.
   */
  readFile(pathname: string): Promise<string>;
  /**
   * Writes the `content` to `pathname` in a single write.
   * @param pathname relative to {@link root}
   * @param content removed one trailing EOL.
   */
  writeFile(pathname: string, content: string): Promise<void>;

  /**
   * Creates a symbolic link to `pathname` pointing at `target`.
   * @param pathname relative to {@link root}
   * @param target relative to {@link root}
   */
  symlink(pathname: string, target: string): Promise<void>;
  unlink(pathname: string): Promise<void>;
  /**
   * Reads the symbolic link at `pathname`
   * @param pathname relative to {@link root}
   * @returns `target` relative to {@link root}
   */
  readlink(pathname: string): Promise<string>;

  exists(pathname: string): Promise<boolean>;
  /**
   * Reads the stats at `pathname`, doesn't follow symbolic links.
   * @param pathname relative to {@link root}
   */
  lstat(pathname: string): Promise<KernelFsStats>;
}

export type { KernelFs, KernelFsEntry, KernelFsNode, KernelFsStats };
