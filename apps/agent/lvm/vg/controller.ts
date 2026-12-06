import type { $ } from "zx";
import type { LVMResponse, VolumeGroup } from "@/lvm/types";

type VolumeGroupFields = typeof vgFields;

const vgFields = [
  "vg_uuid",
  "vg_name",
  "vg_attr",
  "vg_permissions",
  "vg_extendable",
  "vg_exported",
  "vg_size",
  "vg_free",
] as const satisfies Array<keyof VolumeGroup>;

interface VolumeGroupReport {
  vg: Pick<VolumeGroup, VolumeGroupFields[number]>;
}

class VolumeGroupController {
  constructor(private readonly subprocess: $) {}

  get report() {
    return [
      "--reportformat",
      "json_std",
      "--units",
      "b",
      "--nosuffix",
      "--options",
      vgFields.join(","),
    ];
  }

  async findMany() {
    const response = await this.subprocess`vgs ${this.report}`;

    const { report } = response.json<LVMResponse<VolumeGroupReport>>();

    return report.flatMap((report) => report.vg);
  }

  async findOne(name: string) {
    const vgs = await this.findMany();
    const vg = vgs.find((vg) => vg.vg_name === name);

    return vg;
  }
}

export { VolumeGroupController };
