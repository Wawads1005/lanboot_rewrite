import type { $ } from "zx";
import type { LVMResponse, PhysicalVolume } from "@/lvm/types";

type PhysicalVolumeFields = typeof pvFields;

const pvFields = [
  "pv_uuid",
  "dev_size",
  "pv_name",
  "pv_major",
  "pv_minor",
  "pv_size",
  "pv_free",
  "pv_used",
  "pv_attr",
  "pv_allocatable",
  "pv_exported",
] as const satisfies Array<keyof PhysicalVolume>;

interface PhysicalVolumeReport {
  pv: Pick<PhysicalVolume, PhysicalVolumeFields[number]>;
}

class PhysicalVolumeController {
  constructor(private readonly subprocess: $) {}

  get report() {
    return [
      "--reportformat",
      "json_std",
      "--units",
      "b",
      "--nosuffix",
      "--options",
      pvFields.join(","),
    ];
  }

  async findMany() {
    const response = await this.subprocess`pvs ${this.report}`;
    const { report } = response.json<LVMResponse<PhysicalVolumeReport>>();

    return report.flatMap((report) => report.pv);
  }

  async findOne(name: string) {
    const response = await this.subprocess`pvs ${name} ${this.report}`;
    const { report } = response.json<LVMResponse<PhysicalVolumeReport>>();

    const pvs = report.flatMap((report) => report.pv);
    const pv = pvs.find((pv) => pv.pv_name === name);

    return pv;
  }
}

export { PhysicalVolumeController };
