"use client";

import * as React from "react";
import os from "node:os";
import {
  getBlockDevices,
  getPhysicalVolumes,
  getVolumeGroups,
} from "@/actions/storage";
import { getMountInfos } from "@/actions/process";
import type {
  BlockDevice,
  MountInfo,
  PhysicalVolume,
  VolumeGroup,
} from "@lanboot/services";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@lanboot/ui/components/code-block";

function Page() {
  const [blockDevices, setBlockDevices] = React.useState<BlockDevice[]>([]);
  const [physicalVolumes, setPhysicalVolumes] = React.useState<
    PhysicalVolume[]
  >([]);
  const [volumeGroups, setVolumeGroups] = React.useState<VolumeGroup[]>([]);
  const [mountInfos, setMountInfos] = React.useState<MountInfo[]>([]);

  React.useEffect(() => {
    getBlockDevices({}).then((response) =>
      setBlockDevices(response.blockDevices),
    );

    getPhysicalVolumes({}).then((response) =>
      setPhysicalVolumes(response.physicalVolumes),
    );
    getVolumeGroups({}).then((response) =>
      setVolumeGroups(response.volumeGroups),
    );

    getMountInfos({}).then((response) => setMountInfos(response.mountInfos));
  }, []);

  function toCodeBlockLine(values: unknown[]) {
    return JSON.stringify(
      values,
      (_, value) => (typeof value === "bigint" ? value.toString() : value),
      2,
    ).split(os.EOL);
  }

  return (
    <div className="grid grid-cols-4 gap-8">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>Blockdevices</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton
              value={toCodeBlockLine(blockDevices).join(os.EOL)}
            />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent className="max-h-80">
          {toCodeBlockLine(blockDevices).map((line, i) => {
            return <CodeBlockLine key={i}>{line}</CodeBlockLine>;
          })}
        </CodeBlockContent>
      </CodeBlock>
      <CodeBlock>
        <CodeBlockContent>
          {toCodeBlockLine(physicalVolumes).map((line, i) => {
            return <CodeBlockLine key={i}>{line}</CodeBlockLine>;
          })}
        </CodeBlockContent>
      </CodeBlock>
      <CodeBlock>
        <CodeBlockContent>
          {toCodeBlockLine(volumeGroups).map((line, i) => {
            return <CodeBlockLine key={i}>{line}</CodeBlockLine>;
          })}
        </CodeBlockContent>
      </CodeBlock>
      <CodeBlock>
        <CodeBlockContent className="max-h-80">
          {toCodeBlockLine(mountInfos).map((line, i) => {
            return <CodeBlockLine key={i}>{line}</CodeBlockLine>;
          })}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}

export default Page;
