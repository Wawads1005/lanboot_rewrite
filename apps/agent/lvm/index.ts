import { $ } from "zx";
import { VolumeGroupController } from "@/lvm/controllers/vg";
import { PhysicalVolumeController } from "@/lvm/controllers/pv";

class LogicalVolumeManager {
  private readonly subprocess = $;
  readonly volumeGroup: VolumeGroupController;
  readonly physicalVolume: PhysicalVolumeController;

  constructor() {
    this.subprocess.shell = "/usr/bin/bash";
    this.subprocess.timeout = 1000 * 5;
    this.subprocess.nothrow = true;
    this.subprocess.quiet = true;

    this.volumeGroup = new VolumeGroupController(this.subprocess);
    this.physicalVolume = new PhysicalVolumeController(this.subprocess);
  }
}

export { LogicalVolumeManager };
