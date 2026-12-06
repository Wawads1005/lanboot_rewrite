import { $ } from "zx";
import { VolumeGroupController } from "@/lvm/vg/controller";

class LogicalVolumeManager {
  private readonly subprocess = $;
  readonly volumeGroup: VolumeGroupController;

  constructor() {
    this.subprocess.shell = "/usr/bin/bash";
    this.subprocess.timeout = 1000 * 5;
    this.subprocess.nothrow = true;
    this.subprocess.quiet = true;

    this.volumeGroup = new VolumeGroupController(this.subprocess);
  }
}

export { LogicalVolumeManager };
