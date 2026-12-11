"use server";

import { storage } from "@/lib/agent";

export const { getBlockDevices, getPhysicalVolumes, getVolumeGroups } = storage;
