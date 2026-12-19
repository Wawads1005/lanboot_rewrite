import type { ServiceImpl } from "@connectrpc/connect";
import {
  ScsiDevice as IScsiDevice,
  StorageService,
  type BlockDevice as IBlockDevice,
  type BlockDeviceId as IBlockDeviceId,
  type ScsiBlockDevice as IScsiBlockDevice,
  type LoopBlockDevice as ILoopBlockDevice,
  type PhysicalVolume as IPhysicalVolume,
  type VolumeGroup as IVolumeGroup,
  type DiskBlockDevice as IDiskBlockDevice,
  type PartitionBlockDevice as IPartitionBlockDevice,
  type NvmeBlockDevice as INvmeBlockDevice,
} from "@lanboot/services";

import { SysFs } from "@/fs/sysfs";
import type {
  BlockDevice,
  BlockDeviceId,
} from "@/fs/sysfs/blockdevices/blockdevice";
import { LoopBlockDevice } from "@/fs/sysfs/blockdevices/disks/loop";
import {
  ScsiBlockDevice,
  ScsiDevice,
} from "@/fs/sysfs/blockdevices/disks/scsi";
import { LogicalVolumeManager } from "@/lvm";
import type { PhysicalVolume, VolumeGroup } from "@/lvm/types";
import { DiskBlockDevice } from "@/fs/sysfs/blockdevices/disks/disk";
import { PartitionBlockDevice } from "@/fs/sysfs/blockdevices/partition";
import { NvmeBlockDevice } from "@/fs/sysfs/blockdevices/disks/nvme";

function serializeBlockDeviceId(blockDeviceId: BlockDeviceId): IBlockDeviceId {
  return {
    $typeName: "lanboot.storage.v1.BlockDeviceId",
    ...blockDeviceId,
  };
}

function serializeScsiDevice(type: ScsiDevice): IScsiDevice {
  switch (type) {
    case ScsiDevice.DirectAccess:
      return IScsiDevice.DIRECT_ACCESS;
    case ScsiDevice.SequentialAccess:
      return IScsiDevice.SEQUENTIAL_ACCESS;
    case ScsiDevice.WriteOnce:
      return IScsiDevice.WRITE_ONCE;
    case ScsiDevice.CdDvd:
      return IScsiDevice.CD_DVD;
    case ScsiDevice.OpticalMemory:
      return IScsiDevice.OPTICAL_MEMORY;
    case ScsiDevice.MediumChanger:
      return IScsiDevice.MEDIUM_CHARGER;
    case ScsiDevice.EnclosureServices:
      return IScsiDevice.ENCLOSURE_SERVICES;
    case ScsiDevice.SimplifiedDirectAccess:
      return IScsiDevice.SIMPLIFIED_DIRECT_ACCESS;
    default:
      return IScsiDevice.UNSPECIFIED;
  }
}

async function serializePartitions(
  partitions: PartitionBlockDevice[],
): Promise<IPartitionBlockDevice[]> {
  const resolved: IPartitionBlockDevice[] = [];

  for (const partition of partitions) {
    const [start, number] = await Promise.all([
      partition.start(),
      partition.number(),
    ]);

    resolved.push({
      $typeName: "lanboot.storage.v1.PartitionBlockDevice",
      start,
      number,
    });
  }

  return resolved;
}

type Disk =
  | { case: "scsi"; value: IScsiBlockDevice }
  | { case: "loop"; value: ILoopBlockDevice }
  | { case: "nvme"; value: INvmeBlockDevice }
  | { case: undefined; value: undefined };

async function serializeDisk(disk: DiskBlockDevice): Promise<Disk> {
  if (disk instanceof ScsiBlockDevice) {
    const [model, revision, state, type, vendor, wwid] = await Promise.all([
      disk.model(),
      disk.revision(),
      disk.state(),
      disk.type(),
      disk.vendor(),
      disk.wwid(),
    ]);

    const scsi: IScsiBlockDevice = {
      $typeName: "lanboot.storage.v1.ScsiBlockDevice",
      model,
      revision,
      state,
      type: serializeScsiDevice(type),
      vendor,
      wwid: wwid ?? undefined,
    };

    return { case: "scsi", value: scsi };
  }

  if (disk instanceof LoopBlockDevice) {
    const [autoClear, backingFile, offset, sizeLimit] = await Promise.all([
      disk.autoClear(),
      disk.backingFile(),
      disk.offset(),
      disk.sizeLimit(),
    ]);

    const loop: ILoopBlockDevice = {
      $typeName: "lanboot.storage.v1.LoopBlockDevice",
      autoClear: autoClear ?? undefined,
      backingFile: backingFile ?? undefined,
      offset: offset ?? undefined,
      sizeLimit: sizeLimit ?? undefined,
    };

    return { case: "loop", value: loop };
  }

  if (disk instanceof NvmeBlockDevice) {
    const [model, serial, uuid, wwid] = await Promise.all([
      disk.model(),
      disk.serial(),
      disk.uuid(),
      disk.wwid(),
    ]);

    const nvme: INvmeBlockDevice = {
      $typeName: "lanboot.storage.v1.NvmeBlockDevice",
      model,
      serial,
      uuid,
      wwid,
    };

    return { case: "nvme", value: nvme };
  }

  return { case: undefined, value: undefined };
}

type Device =
  | { case: "disk"; value: IDiskBlockDevice }
  | { case: "partition"; value: IPartitionBlockDevice }
  | { case: undefined; value: undefined };

async function serializeDevice(blockDevice: BlockDevice): Promise<Device> {
  if (blockDevice instanceof DiskBlockDevice) {
    const [capability, diskSequence, hidden, removable, partitions] =
      await Promise.all([
        blockDevice.capability(),
        blockDevice.diskSeq(),
        blockDevice.hidden(),
        blockDevice.removable(),
        blockDevice.partitions(),
      ]);

    const disk: IDiskBlockDevice = {
      $typeName: "lanboot.storage.v1.DiskBlockDevice",
      capability,
      diskSequence,
      hidden,
      removable,
      disk: await serializeDisk(blockDevice),
      partitions: await serializePartitions(partitions),
    };

    return { case: "disk", value: disk };
  }

  if (blockDevice instanceof PartitionBlockDevice) {
    const [number, start] = await Promise.all([
      blockDevice.number(),
      blockDevice.start(),
    ]);

    const partition: IPartitionBlockDevice = {
      $typeName: "lanboot.storage.v1.PartitionBlockDevice",
      number,
      start,
    };

    return { case: "partition", value: partition };
  }

  return { case: undefined, value: undefined };
}

async function serializeBlockDevices(blockDevices: BlockDevice[]) {
  const resolved: IBlockDevice[] = [];

  for (const blockDevice of blockDevices) {
    const [alignmentOffset, dev, discardAlignment, readOnly, size] =
      await Promise.all([
        blockDevice.alignmentOffset(),
        blockDevice.dev(),
        blockDevice.discardAlignment(),
        blockDevice.readOnly(),
        blockDevice.size(),
      ]);

    const block: IBlockDevice = {
      $typeName: "lanboot.storage.v1.BlockDevice",
      alignmentOffset,
      dev: serializeBlockDeviceId(dev),
      discardAlignment,
      readOnly,
      size,
      name: blockDevice.name,
      device: await serializeDevice(blockDevice),
    };

    resolved.push(block);
  }

  return resolved;
}

function serializePhysicalVolumes(
  physicalVolumes: PhysicalVolume[],
): IPhysicalVolume[] {
  const resolved: IPhysicalVolume[] = physicalVolumes.map((physicalVolume) => {
    return {
      $typeName: "lanboot.storage.v1.PhysicalVolume",
      attributes: physicalVolume.pv_attr,
      format: physicalVolume.pv_fmt,
      name: physicalVolume.pv_name,
      volumeGroup: physicalVolume.vg_name,
      free: BigInt(physicalVolume.pv_free),
      size: BigInt(physicalVolume.pv_size),
    };
  });

  return resolved;
}

function serializeVolumeGroups(volumeGroups: VolumeGroup[]): IVolumeGroup[] {
  const resolved: IVolumeGroup[] = volumeGroups.map((volumeGroup) => {
    return {
      $typeName: "lanboot.storage.v1.VolumeGroup",
      attributes: volumeGroup.vg_attr,
      name: volumeGroup.vg_name,
      size: BigInt(volumeGroup.vg_size),
      free: BigInt(volumeGroup.vg_free),
      lvCount: volumeGroup.lv_count,
      pvCount: volumeGroup.pv_count,
      snapCount: volumeGroup.snap_count,
    };
  });

  return resolved;
}

class Storage implements ServiceImpl<typeof StorageService> {
  async getBlockDevices() {
    const sysfs = SysFs.open();
    const blockDevices = await sysfs.block.findMany();

    return { blockDevices: await serializeBlockDevices(blockDevices) };
  }

  async getPhysicalVolumes() {
    const lvm = new LogicalVolumeManager();
    const physicalVolumes = await lvm.physicalVolume.findMany();

    return { physicalVolumes: serializePhysicalVolumes(physicalVolumes) };
  }

  async getVolumeGroups() {
    const lvm = new LogicalVolumeManager();
    const volumeGroups = await lvm.volumeGroup.findMany();

    return { volumeGroups: serializeVolumeGroups(volumeGroups) };
  }
}

export { Storage, serializeBlockDeviceId };
