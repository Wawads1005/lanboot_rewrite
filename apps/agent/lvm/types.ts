interface LVMResponse<TReport> {
  report: TReport[];
  log: LVMLog[];
}

interface LVMLog {
  log_seq_num: number;
  log_type: string;
  log_context: string;
  log_object_type: string;
  log_object_name: string;
  log_object_id: string;
  log_object_group: string;
  log_object_group_id: string;
  log_message: string;
  log_errno: number;
  log_ret_code: number;
}

interface VolumeGroup {
  vg_name: string;
  vg_attr: string;
  vg_size: string;
  vg_free: string;
  pv_count: number;
  lv_count: number;
  snap_count: number;
}

interface PhysicalVolume {
  vg_name: string;
  pv_name: string;
  pv_fmt: string;
  pv_attr: string;
  pv_size: string;
  pv_free: string;
}

export type { LVMResponse, LVMLog, VolumeGroup, PhysicalVolume };
