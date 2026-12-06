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
  vg_fmt: string;
  vg_uuid: string;
  vg_name: string;
  vg_attr: string;
  vg_permissions: string;
  vg_extendable: number;
  vg_exported: number;
  vg_autoactivation: number;
  vg_partial: number;
  vg_allocation_policy: string;
  vg_clustered: number;
  vg_shared: number;
  vg_size: string;
  vg_free: string;
  vg_sysid: string;
  vg_systemid: string;
  vg_lock_type: string;
  vg_lock_args: string;
  vg_extent_size: string;
  vg_extent_count: number;
  vg_free_count: number;
  max_lv: number;
  max_pv: number;
  pv_count: number;
  vg_missing_pv_count: number;
  lv_count: number;
  snap_count: number;
  vg_seqno: number;
  vg_tags: string[];
  vg_profile: string;
  vg_mda_count: number;
  vg_mda_used_count: number;
  vg_mda_free: string;
  vg_mda_size: string;
  vg_mda_copies: number;
}

interface PhysicalVolume {
  pv_fmt: string;
  pv_uuid: string;
  dev_size: string;
  pv_name: string;
  pv_major: number;
  pv_minor: number;
  pv_mda_free: string;
  pv_mda_size: string;
  pv_ext_vsn: number;
  pe_start: string;
  pv_size: string;
  pv_free: string;
  pv_used: string;
  pv_attr: string;
  pv_allocatable: number;
  pv_exported: number;
  pv_missing: number;
  pv_pe_count: number;
  pv_pe_alloc_count: number;
  pv_tags: any[];
  pv_mda_count: number;
  pv_mda_used_count: number;
  pv_ba_start: string;
  pv_ba_size: string;
  pv_in_use: number;
  pv_duplicate: number;
  pv_device_id: string;
  pv_device_id_type: string;
}

export type { LVMResponse, LVMLog, VolumeGroup, PhysicalVolume };
