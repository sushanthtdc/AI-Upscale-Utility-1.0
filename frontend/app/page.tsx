"use client";

import { useStudioStore } from "@/lib/store";
import { UploadScreen } from "@/components/upload/UploadScreen";
import { StudioScreen } from "@/components/studio/StudioScreen";

export default function Home() {
  const phase = useStudioStore((s) => s.phase);
  return phase === "upload" ? <UploadScreen /> : <StudioScreen />;
}
