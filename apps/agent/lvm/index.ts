import { $ } from "zx";

import type { PhysicalVolume, VolumeGroup } from "@/lvm/types";
import type { LVMController } from "@/lvm/controllers/controller";
import { PhysicalVolumeController } from "@/lvm/controllers/pv";
import { VolumeGroupController } from "@/lvm/controllers/vg";

class LogicalVolumeManager {
  private readonly subprocess = $;
  readonly physicalVolume: LVMController<PhysicalVolume>;
  readonly volumeGroup: LVMController<VolumeGroup>;

  constructor() {
    this.subprocess.shell = "/usr/bin/bash";
    this.subprocess.timeout = 1000 * 5;
    this.subprocess.nothrow = true;
    this.subprocess.quiet = true;

    this.physicalVolume = new PhysicalVolumeController(this.subprocess);
    this.volumeGroup = new VolumeGroupController(this.subprocess);
  }
}

export { LogicalVolumeManager };
