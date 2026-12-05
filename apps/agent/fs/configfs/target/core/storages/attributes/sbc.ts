import { StorageAttributes } from "@/fs/configfs/target/core/storages/attributes/attribute";
import path from "node:path";

class SbcAttributes extends StorageAttributes {
  /** Reads whether model alias emulation is enabled. */
  async emulateModelAlias(): Promise<boolean>;
  /** Updates model alias emulation. */
  async emulateModelAlias(value: boolean): Promise<void>;
  async emulateModelAlias(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_model_alias");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);

    return Number(raw) === 1;
  }

  /** Reads whether DPO emulation is enabled. */
  async emulateDpo(): Promise<boolean>;
  /** Updates DPO emulation. */
  async emulateDpo(value: boolean): Promise<void>;
  async emulateDpo(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_dpo");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether FUA write emulation is enabled. */
  async emulateFuaWrite(): Promise<boolean>;
  /** Updates FUA write emulation. */
  async emulateFuaWrite(value: boolean): Promise<void>;
  async emulateFuaWrite(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_fua_write");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether FUA read emulation is enabled. */
  async emulateFuaRead(): Promise<boolean>;
  /** Updates FUA read emulation. */
  async emulateFuaRead(value: boolean): Promise<void>;
  async emulateFuaRead(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_fua_read");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether write cache emulation is enabled. */
  async emulateWriteCache(): Promise<boolean>;
  /** Updates write cache emulation. */
  async emulateWriteCache(value: boolean): Promise<void>;
  async emulateWriteCache(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_write_cache");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads the unit attention interlock control. */
  async emulateUaIntlckCtrl(): Promise<number>;
  /** Updates the unit attention interlock control. */
  async emulateUaIntlckCtrl(value: number): Promise<void>;
  async emulateUaIntlckCtrl(value?: number) {
    const pathname = path.join(this.pathname, "emulate_ua_intlck_ctrl");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads whether TAS emulation is enabled. */
  async emulateTas(): Promise<boolean>;
  /** Updates TAS emulation. */
  async emulateTas(value: boolean): Promise<void>;
  async emulateTas(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_tas");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether TPU emulation is enabled. */
  async emulateTpu(): Promise<boolean>;
  /** Updates TPU emulation. */
  async emulateTpu(value: boolean): Promise<void>;
  async emulateTpu(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_tpu");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether TPWS emulation is enabled. */
  async emulateTpws(): Promise<boolean>;
  /** Updates TPWS emulation. */
  async emulateTpws(value: boolean): Promise<void>;
  async emulateTpws(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_tpws");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether compare and write emulation is enabled. */
  async emulateCaw(): Promise<boolean>;
  /** Updates compare and write emulation. */
  async emulateCaw(value: boolean): Promise<void>;
  async emulateCaw(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_caw");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether third-party copy emulation is enabled. */
  async emulate3pc(): Promise<boolean>;
  /** Updates third-party copy emulation. */
  async emulate3pc(value: boolean): Promise<void>;
  async emulate3pc(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_3pc");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether persistent reservation emulation is enabled. */
  async emulatePr(): Promise<boolean>;
  /** Updates persistent reservation emulation. */
  async emulatePr(value: boolean): Promise<void>;
  async emulatePr(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_pr");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads the protection type. */
  async piProtType(): Promise<number>;
  /** Updates the protection type. */
  async piProtType(value: number): Promise<void>;
  async piProtType(value?: number) {
    const pathname = path.join(this.pathname, "pi_prot_type");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads the hardware protection type. */
  async hwPiProtType(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_pi_prot_type");
    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads the protection format. */
  async piProtFormat(): Promise<number>;
  /** Updates the protection format. */
  async piProtFormat(value: number): Promise<void>;
  async piProtFormat(value?: number) {
    const pathname = path.join(this.pathname, "pi_prot_format");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads the protection verification mode. */
  async piProtVerify(): Promise<number>;
  /** Updates the protection verification mode. */
  async piProtVerify(value: number): Promise<void>;
  async piProtVerify(value?: number) {
    const pathname = path.join(this.pathname, "pi_prot_verify");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads whether PR ISIDs are enforced. */
  async enforcePrIsids(): Promise<boolean>;
  /** Updates PR ISID enforcement. */
  async enforcePrIsids(value: boolean): Promise<void>;
  async enforcePrIsids(value?: boolean) {
    const pathname = path.join(this.pathname, "enforce_pr_isids");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether the device is non-rotational. */
  async isNonrot(): Promise<boolean>;
  /** Updates non-rotational status. */
  async isNonrot(value: boolean): Promise<void>;
  async isNonrot(value?: boolean) {
    const pathname = path.join(this.pathname, "is_nonrot");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether restricted reordering emulation is enabled. */
  async emulateRestReord(): Promise<boolean>;
  /** Updates restricted reordering emulation. */
  async emulateRestReord(value: boolean): Promise<void>;
  async emulateRestReord(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_rest_reord");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether PR APTPL is forced. */
  async forcePrAptpl(): Promise<boolean>;
  /** Updates PR APTPL enforcement. */
  async forcePrAptpl(value: boolean): Promise<void>;
  async forcePrAptpl(value?: boolean) {
    const pathname = path.join(this.pathname, "force_pr_aptpl");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads the hardware block size. */
  async hwBlockSize(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_block_size");
    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the block size. */
  async blockSize(): Promise<number>;
  async blockSize(value: number): Promise<void>;
  async blockSize(value?: number) {
    const pathname = path.join(this.pathname, "block_size");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads the hardware maximum sectors. */
  async hwMaxSectors(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_max_sectors");
    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the optimal sectors. */
  async optimalSectors(): Promise<number>;
  async optimalSectors(value: number): Promise<void>;
  async optimalSectors(value?: number) {
    const pathname = path.join(this.pathname, "optimal_sectors");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads the hardware queue depth. */
  async hwQueueDepth(): Promise<number> {
    const pathname = path.join(this.pathname, "hw_queue_depth");
    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the queue depth. */
  async queueDepth(): Promise<number>;
  async queueDepth(value: number): Promise<void>;
  async queueDepth(value?: number) {
    const pathname = path.join(this.pathname, "queue_depth");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the maximum UNMAP LBA count. */
  async maxUnmapLbaCount(): Promise<number>;
  async maxUnmapLbaCount(value: number): Promise<void>;
  async maxUnmapLbaCount(value?: number) {
    const pathname = path.join(this.pathname, "max_unmap_lba_count");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the maximum UNMAP block descriptor count. */
  async maxUnmapBlockDescCount(): Promise<number>;
  async maxUnmapBlockDescCount(value: number): Promise<void>;
  async maxUnmapBlockDescCount(value?: number) {
    const pathname = path.join(this.pathname, "max_unmap_block_desc_count");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the UNMAP granularity. */
  async unmapGranularity(): Promise<number>;
  async unmapGranularity(value: number): Promise<void>;
  async unmapGranularity(value?: number) {
    const pathname = path.join(this.pathname, "unmap_granularity");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the UNMAP granularity alignment. */
  async unmapGranularityAlignment(): Promise<number>;
  async unmapGranularityAlignment(value: number): Promise<void>;
  async unmapGranularityAlignment(value?: number) {
    const pathname = path.join(this.pathname, "unmap_granularity_alignment");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates whether UNMAP zeroes data. */
  async unmapZeroesData(): Promise<number>;
  async unmapZeroesData(value: number): Promise<void>;
  async unmapZeroesData(value?: number) {
    const pathname = path.join(this.pathname, "unmap_zeroes_data");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads or updates the maximum WRITE SAME length. */
  async maxWriteSameLen(): Promise<number>;
  async maxWriteSameLen(value: number): Promise<void>;
  async maxWriteSameLen(value?: number) {
    const pathname = path.join(this.pathname, "max_write_same_len");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, String(value));
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw);
  }

  /** Reads whether ALUA is supported. */
  async aluaSupport(): Promise<boolean>;
  /** Updates ALUA support. */
  async aluaSupport(value: boolean): Promise<void>;
  async aluaSupport(value?: boolean) {
    const pathname = path.join(this.pathname, "alua_support");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether persistent group reservations are supported. */
  async pgrSupport(): Promise<boolean>;
  /** Updates persistent group reservation support. */
  async pgrSupport(value: boolean): Promise<void>;
  async pgrSupport(value?: boolean) {
    const pathname = path.join(this.pathname, "pgr_support");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }

  /** Reads whether REPORT SUPPORTED OPERATION CODES emulation is enabled. */
  async emulateRsoc(): Promise<boolean>;
  /** Updates REPORT SUPPORTED OPERATION CODES emulation. */
  async emulateRsoc(value: boolean): Promise<void>;
  async emulateRsoc(value?: boolean) {
    const pathname = path.join(this.pathname, "emulate_rsoc");

    if (typeof value !== "undefined") {
      return await this.fs.writeFile(pathname, value ? "1" : "0");
    }

    const raw = await this.fs.readFile(pathname);
    return Number(raw) === 1;
  }
}

export { SbcAttributes };
