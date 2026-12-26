"use client";

import { disks, type Disk, type DiskConnection } from "@/data/storage";
import { Badge } from "@lanboot/ui/components/badge";
import { Button } from "@lanboot/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@lanboot/ui/components/table";
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { SquareArrowUpRightExitIcon } from "lucide-react";
import Link from "next/link";

type Bytes = bigint | number;
type ByteSystem = "binary" | "decimal";

interface FormatBytesOptions {
  system?: ByteSystem;
  decimals?: number;
}

function formatBytes(bytes: Bytes, options: FormatBytesOptions = {}): string {
  const { system = "binary", decimals = 2 } = options;

  const value = Number(bytes);

  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError("Bytes must be a non-negative finite number.");
  }

  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new RangeError("Decimals must be a non-negative integer.");
  }

  if (value === 0) return "0 Bytes";

  const base = system === "binary" ? 1024 : 1000;
  const units =
    system === "binary"
      ? ["Bytes", "KiB", "MiB", "GiB", "TiB", "PiB", "EiB"]
      : ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB"];

  const exponent = Math.min(
    Math.floor(Math.log(value) / Math.log(base)),
    units.length - 1,
  );

  const size = value / Math.pow(base, exponent);

  return `${size.toFixed(decimals)} ${units[exponent]}`;
}

function getConnectionLocation(connection: DiskConnection): string {
  const { transport } = connection;

  switch (transport.type) {
    case "pcie": {
      const { location } = transport;
      return [location.address, location.slot].filter(Boolean).join(" · ");
    }

    case "sata": {
      const { location } = transport;
      return [location.ataPort, location.controllerAddress]
        .filter(Boolean)
        .join(" · ");
    }

    case "sas": {
      const { location } = transport;
      return [
        location.address,
        location.phy !== null ? `PHY ${location.phy}` : null,
      ]
        .filter(Boolean)
        .join(" · ");
    }

    case "usb": {
      const { location } = transport;
      return `USB path ${location.path}`;
    }
  }
}

type Features = typeof features;

const features = tableFeatures({});

const columnHelper = createColumnHelper<Features, Disk>();

const columns = columnHelper.columns([
  columnHelper.display({
    id: "disk",
    header: "Disk",
    cell: (context) => {
      const { name, model, vendor } = context.row.original;

      return (
        <div className="grid gap-0.5">
          <div className="font-semibold">/dev/{name}</div>
          {vendor && model && (
            <div className="text-xs text-muted-foreground">
              {vendor} &middot; {model}
            </div>
          )}
        </div>
      );
    },
  }),
  columnHelper.accessor("connection", {
    header: "Connection",
    cell: (context) => {
      const connection = context.getValue();

      return (
        <div className="grid gap-1">
          <div className="flex items-center gap-2">
            <span className="font-medium uppercase">{connection.protocol}</span>
            &middot;
            <Badge variant="secondary">
              {connection.transport.type.toUpperCase()}
            </Badge>
          </div>

          <span className="text-xs text-muted-foreground">
            {getConnectionLocation(connection)}
          </span>
        </div>
      );
    },
  }),
  columnHelper.accessor("size", {
    header: "Size",
    cell: (context) => {
      const size = context.getValue();

      return <span>{formatBytes(size, { system: "decimal" })}</span>;
    },
  }),
  columnHelper.accessor("partitions", {
    header: "Partitions",
    cell: (context) => {
      const partitions = context.getValue();

      return (
        <div className="grid gap-0.5">
          {partitions.slice(0, 3).map((partition) => {
            const key = `${partition.id.major}:${partition.id.minor}`;

            return (
              <Badge key={key} variant="outline">
                /dev/{partition.name}
              </Badge>
            );
          })}
        </div>
      );
    },
  }),
  columnHelper.accessor("mountPoints", {
    header: "Mountpoints",
    cell: (context) => {
      const mountPoints = context.getValue();

      return (
        <div className="grid gap-0.5">
          {mountPoints.slice(0, 3).map((mountPoint) => {
            return (
              <Badge key={mountPoint} variant="outline">
                {mountPoint}
              </Badge>
            );
          })}
        </div>
      );
    },
  }),
  columnHelper.display({
    id: "link",
    cell: (context) => {
      const { name } = context.row.original;

      return (
        <Button
          variant="ghost"
          size="icon-sm"
          nativeButton={false}
          render={
            <Link href={{ pathname: `/admin/storage/${name}` }}>
              <SquareArrowUpRightExitIcon />
            </Link>
          }
        />
      );
    },
  }),
]);

function StoragePage() {
  const table = useTable({
    features,
    columns,
    data: disks,
  });

  return (
    <div className="container mx-auto space-y-8 px-4 py-8 md:space-y-16 md:px-8">
      <div className="grid gap-1">
        <h1 className="text-lg font-semibold">Storage</h1>
        <p className="text-sm text-muted-foreground">
          Manage your storage resources here.
        </p>
      </div>
      <div>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => {
              return (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder ? null : (
                          <table.FlexRender header={header} />
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableHeader>
          <TableBody>
            {table.getCoreRowModel().rows.map((row) => {
              return (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => {
                    return (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default StoragePage;
