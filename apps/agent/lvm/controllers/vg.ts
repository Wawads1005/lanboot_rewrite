import type { LVMResponse, VolumeGroup } from "@/lvm/types";
import { LVMController, LVMError } from "@/lvm/controllers/controller";

interface VolumeGroupReport {
  vg: VolumeGroup[];
}

class VolumeGroupController extends LVMController<VolumeGroup> {
  async findMany(): Promise<VolumeGroup[]> {
    const response = await this.subprocess`vgs ${this.options}`;
    const { log: logs, report: reports } =
      response.json<LVMResponse<VolumeGroupReport>>();

    if (!response.ok) {
      throw new LVMError(logs);
    }

    return reports.flatMap((report) => report.vg);
  }

  async findOne(name: string): Promise<VolumeGroup> {
    const response = await this.subprocess`vgs ${name} ${this.options}`;
    const { log: logs, report: reports } =
      response.json<LVMResponse<VolumeGroupReport>>();

    if (!response.ok) {
      throw new LVMError(logs);
    }

    const vgs = reports.flatMap((report) => report.vg);
    const vg = vgs.at(0)!;

    return vg;
  }
}

export { VolumeGroupController };
