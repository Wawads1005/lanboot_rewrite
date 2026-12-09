import { LVMController, LVMError } from "@/lvm/controllers/controller";
import type { LVMResponse, PhysicalVolume } from "@/lvm/types";

interface PhysicalVolumeReport {
  pv: PhysicalVolume[];
}

class PhysicalVolumeController extends LVMController<PhysicalVolume> {
  async findMany(): Promise<PhysicalVolume[]> {
    const response = await this.subprocess`pvs ${this.options}`;
    const { log: logs, report: reports } =
      response.json<LVMResponse<PhysicalVolumeReport>>();

    if (!response.ok) {
      throw new LVMError(logs);
    }

    return reports.flatMap((report) => report.pv);
  }

  async findOne(name: string): Promise<PhysicalVolume> {
    const response = await this.subprocess`pvs ${name} ${this.options}`;

    const { log: logs, report: reports } =
      response.json<LVMResponse<PhysicalVolumeReport>>();

    if (!response.ok) {
      throw new LVMError(logs);
    }

    const pvs = reports.flatMap((report) => report.pv);
    const pv = pvs.at(0)!;

    return pv;
  }
}

export { PhysicalVolumeController };
