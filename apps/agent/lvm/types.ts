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

export type { LVMResponse, LVMLog, VolumeGroup };
