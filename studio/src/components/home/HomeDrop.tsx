"use client";
import { useRouter } from "next/navigation";
import { Dropzone } from "@/components/ui/Dropzone";

export function HomeDrop() {
  const router = useRouter();
  return <Dropzone className="h-full" title="Drop a video to edit" onUploaded={(a) => router.push(`/auto-edit?assets=${a.map((x) => x.id).join(",")}`)} />;
}
