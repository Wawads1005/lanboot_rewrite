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
} from "@lanboot/services";

import { SysFs } from "@/fs/sysfs";
import type {
  BlockDevice,
  BlockDeviceId,
} from "@/fs/sysfs/blockdevices/blockdevice";
import { LoopBlockDevice } from "@/fs/sysfs/blockdevices/loop";
import { ScsiBlockDevice, ScsiDevice } from "@/fs/sysfs/blockdevices/scsi";
import { LogicalVolumeManager } from "@/lvm";
import type { PhysicalVolume, VolumeGroup } from "@/lvm/types";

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

type Device =
  | {
      case: "scsi";
      value: IScsiBlockDevice;
    }
  | { case: "loop"; value: ILoopBlockDevice }
  | { case: undefined; value: undefined };

async function serializeDevice(blockDevice: BlockDevice): Promise<Device> {
  if (blockDevice instanceof ScsiBlockDevice) {
    const [model, revision, state, vendor, wwid, type] = await Promise.all([
      blockDevice.model(),
      blockDevice.rev(),
      blockDevice.state(),
      blockDevice.vendor(),
      blockDevice.wwid(),
      blockDevice.type(),
    ]);

    const device: IScsiBlockDevice = {
      $typeName: "lanboot.storage.v1.ScsiBlockDevice",
      model,
      revision,
      state,
      vendor,
      wwid,
      type: serializeScsiDevice(type),
    };

    return { case: "scsi", value: device };
  }

  if (blockDevice instanceof LoopBlockDevice) {
    const [autoClear, backingFile, offset, sizeLimit] = await Promise.all([
      blockDevice.autoClear(),
      blockDevice.backingFile(),
      blockDevice.offset(),
      blockDevice.sizeLimit(),
    ]);

    const device: ILoopBlockDevice = {
      $typeName: "lanboot.storage.v1.LoopBlockDevice",
      autoClear: autoClear ?? undefined,
      backingFile: backingFile ?? undefined,
      offset: offset ?? undefined,
      sizeLimit: sizeLimit ?? undefined,
    };

    return { case: "loop", value: device };
  }

  return { case: undefined, value: undefined };
}

async function serializeBlockDevices(blockDevices: BlockDevice[]) {
  const resolved: IBlockDevice[] = [];

  for (const blockDevice of blockDevices) {
    const [
      alignmentOffset,
      capability,
      dev,
      discardAlignment,
      diskSequence,
      readOnly,
      removable,
      hidden,
      size,
      device,
    ] = await Promise.all([
      blockDevice.alignmentOffset(),
      blockDevice.capability(),
      blockDevice.dev(),
      blockDevice.discardAlignment(),
      blockDevice.diskSeq(),
      blockDevice.readOnly(),
      blockDevice.removable(),
      blockDevice.hidden(),
      blockDevice.size(),
      serializeDevice(blockDevice),
    ]);

    const block: IBlockDevice = {
      $typeName: "lanboot.storage.v1.BlockDevice",
      alignmentOffset,
      capability,
      dev: serializeBlockDeviceId(dev),
      discardAlignment,
      diskSequence,
      readOnly,
      removable,
      hidden,
      size,
      device,
      name: blockDevice.name,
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

export { Storage };
