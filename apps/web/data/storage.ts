type DiskConnection =
  | {
      protocol: "nvme";
      transport: {
        type: "pcie";
        location: {
          address: string;
          slot: string | null;
        };
      };
    }
  | {
      protocol: "ata";
      transport: {
        type: "sata";
        location: {
          ataPort: string;
          controllerAddress: string | null;
        };
      };
    }
  | {
      protocol: "scsi";
      transport: {
        type: "sas";
        location: {
          address: string;
          phy: number | null;
        };
      };
    }
  | {
      protocol: "scsi";
      transport: {
        type: "usb";
        location: {
          path: string;
        };
      };
    };

interface BlockId {
  major: number;
  minor: number;
}

interface Block {
  id: BlockId;
  name: string;
  size: bigint;
  isReadonly: boolean;
  isRemovable: boolean;
  isRotational: boolean;
  mountPoints: string[];
}

interface Partition extends Block {
  start: bigint;
  number: number;
}

interface Disk extends Block {
  model: string | null;
  vendor: string | null;
  connection: DiskConnection;
  partitions: Partition[];
}

const disks: Disk[] = [
  // 1. SATA HDD - System disk
  {
    id: { major: 8, minor: 0 },
    name: "sda",
    size: 4000787030016n,
    isReadonly: false,
    isRemovable: false,
    isRotational: true,
    mountPoints: ["/", "/boot"],
    model: "ST4000DM004",
    vendor: "Seagate",
    connection: {
      protocol: "ata",
      transport: {
        type: "sata",
        location: {
          ataPort: "ata1",
          controllerAddress: "0000:00:17.0",
        },
      },
    },
    partitions: [
      {
        id: { major: 8, minor: 1 },
        name: "sda1",
        size: 1073741824n,
        isReadonly: false,
        isRemovable: false,
        isRotational: true,
        mountPoints: ["/boot"],
        start: 2048n,
        number: 1,
      },
      {
        id: { major: 8, minor: 2 },
        name: "sda2",
        size: 3999713288192n,
        isReadonly: false,
        isRemovable: false,
        isRotational: true,
        mountPoints: ["/"],
        start: 2099200n,
        number: 2,
      },
    ],
  },

  // 2. NVMe SSD - Available
  {
    id: { major: 259, minor: 0 },
    name: "nvme0n1",
    size: 2000398934016n,
    isReadonly: false,
    isRemovable: false,
    isRotational: false,
    mountPoints: [],
    model: "Samsung SSD 990 PRO 2TB",
    vendor: "Samsung",
    connection: {
      protocol: "nvme",
      transport: {
        type: "pcie",
        location: {
          address: "0000:01:00.0",
          slot: "M.2 Slot 1",
        },
      },
    },
    partitions: [],
  },

  // 3. SATA HDD - Mounted archive
  {
    id: { major: 8, minor: 16 },
    name: "sdb",
    size: 2000398934016n,
    isReadonly: false,
    isRemovable: false,
    isRotational: true,
    mountPoints: ["/mnt/archive"],
    model: "WD20EZAZ",
    vendor: "Western Digital",
    connection: {
      protocol: "ata",
      transport: {
        type: "sata",
        location: {
          ataPort: "ata2",
          controllerAddress: "0000:00:17.0",
        },
      },
    },
    partitions: [
      {
        id: { major: 8, minor: 17 },
        name: "sdb1",
        size: 2000398934016n,
        isReadonly: false,
        isRemovable: false,
        isRotational: true,
        mountPoints: ["/mnt/archive"],
        start: 2048n,
        number: 1,
      },
    ],
  },

  // 4. SATA SSD - Available
  {
    id: { major: 8, minor: 32 },
    name: "sdc",
    size: 500107862016n,
    isReadonly: false,
    isRemovable: false,
    isRotational: false,
    mountPoints: [],
    model: "870 EVO 500GB",
    vendor: "Samsung",
    connection: {
      protocol: "ata",
      transport: {
        type: "sata",
        location: {
          ataPort: "ata3",
          controllerAddress: "0000:00:17.0",
        },
      },
    },
    partitions: [],
  },

  // 5. NVMe SSD - Multiple partitions
  {
    id: { major: 259, minor: 1 },
    name: "nvme1n1",
    size: 1000204886016n,
    isReadonly: false,
    isRemovable: false,
    isRotational: false,
    mountPoints: ["/home"],
    model: "WD_BLACK SN770 1TB",
    vendor: "Western Digital",
    connection: {
      protocol: "nvme",
      transport: {
        type: "pcie",
        location: {
          address: "0000:02:00.0",
          slot: "M.2 Slot 2",
        },
      },
    },
    partitions: [
      {
        id: { major: 259, minor: 2 },
        name: "nvme1n1p1",
        size: 524288000n,
        isReadonly: false,
        isRemovable: false,
        isRotational: false,
        mountPoints: [],
        start: 2048n,
        number: 1,
      },
      {
        id: { major: 259, minor: 3 },
        name: "nvme1n1p2",
        size: 999680245760n,
        isReadonly: false,
        isRemovable: false,
        isRotational: false,
        mountPoints: ["/home"],
        start: 1026048n,
        number: 2,
      },
    ],
  },

  // 6. SAS HDD - Available
  {
    id: { major: 8, minor: 48 },
    name: "sdd",
    size: 1200013862500n,
    isReadonly: false,
    isRemovable: false,
    isRotational: true,
    mountPoints: [],
    model: "ST1200MM0129",
    vendor: "Seagate",
    connection: {
      protocol: "scsi",
      transport: {
        type: "sas",
        location: {
          address: "5000C500AABBCCDD",
          phy: 2,
        },
      },
    },
    partitions: [],
  },

  // 7. SATA HDD - Read-only
  {
    id: { major: 8, minor: 64 },
    name: "sde",
    size: 600117512192n,
    isReadonly: true,
    isRemovable: false,
    isRotational: true,
    mountPoints: [],
    model: "ST6000NM0034",
    vendor: "Seagate",
    connection: {
      protocol: "ata",
      transport: {
        type: "sata",
        location: {
          ataPort: "ata4",
          controllerAddress: "0000:00:17.0",
        },
      },
    },
    partitions: [],
  },

  // 8. USB external HDD
  {
    id: { major: 8, minor: 80 },
    name: "sdf",
    size: 500107862016n,
    isReadonly: false,
    isRemovable: true,
    isRotational: true,
    mountPoints: ["/media/backup"],
    model: "Expansion Portable",
    vendor: "Seagate",
    connection: {
      protocol: "scsi",
      transport: {
        type: "usb",
        location: {
          path: "1-2.3",
        },
      },
    },
    partitions: [
      {
        id: { major: 8, minor: 81 },
        name: "sdf1",
        size: 500107862016n,
        isReadonly: false,
        isRemovable: true,
        isRotational: true,
        mountPoints: ["/media/backup"],
        start: 2048n,
        number: 1,
      },
    ],
  },

  // 9. NVMe SSD - Available
  {
    id: { major: 259, minor: 4 },
    name: "nvme2n1",
    size: 4000787030016n,
    isReadonly: false,
    isRemovable: false,
    isRotational: false,
    mountPoints: [],
    model: "Crucial P3 Plus 4TB",
    vendor: "Micron",
    connection: {
      protocol: "nvme",
      transport: {
        type: "pcie",
        location: {
          address: "0000:03:00.0",
          slot: "M.2 Slot 3",
        },
      },
    },
    partitions: [],
  },

  // 10. SATA HDD - Multiple partitions
  {
    id: { major: 8, minor: 96 },
    name: "sdg",
    size: 8001563222016n,
    isReadonly: false,
    isRemovable: false,
    isRotational: true,
    mountPoints: ["/mnt/data", "/mnt/media"],
    model: "ST8000DM004",
    vendor: "Seagate",
    connection: {
      protocol: "ata",
      transport: {
        type: "sata",
        location: {
          ataPort: "ata5",
          controllerAddress: "0000:00:17.0",
        },
      },
    },
    partitions: [
      {
        id: { major: 8, minor: 97 },
        name: "sdg1",
        size: 4000787030016n,
        isReadonly: false,
        isRemovable: false,
        isRotational: true,
        mountPoints: ["/mnt/data"],
        start: 2048n,
        number: 1,
      },
      {
        id: { major: 8, minor: 98 },
        name: "sdg2",
        size: 4000776192000n,
        isReadonly: false,
        isRemovable: false,
        isRotational: true,
        mountPoints: ["/mnt/media"],
        start: 7814037152n,
        number: 2,
      },
    ],
  },
];

export { disks };
export type { Partition, Disk, DiskConnection };
