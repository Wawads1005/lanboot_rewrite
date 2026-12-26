import { disks } from "@/data/storage";
import { notFound } from "next/navigation";

async function StorageDetails({ params }: PageProps<"/admin/storage/[name]">) {
  const { name } = await params;

  const foundDisk = disks.find((disk) => disk.name === name);

  if (!foundDisk) {
    return notFound();
  }

  return <>{name}</>;
}

export default StorageDetails;
