"use client";

import { useStudioStore } from "@/lib/store";
import { useUpscale } from "@/lib/useUpscale";
import { Button } from "@/components/ui/Button";

const STATUS_STYLE: Record<string, string> = {
  queued: "bg-grey-600",
  processing: "bg-signal animate-pulse",
  done: "bg-signal",
  error: "bg-red-600",
};

export function Filmstrip() {
  const { images, activeAssetId, setActiveAsset } = useStudioStore();
  const { runAll } = useUpscale();

  const doneCount = images.filter((i) => i.status === "done").length;

  return (
    <div className="flex h-[132px] shrink-0 flex-col border-t border-line bg-panel">
      <div className="flex h-8 items-center justify-between border-b border-line-soft px-4">
        <span className="text-[10px] uppercase tracking-wider text-grey-500">
          {images.length} image{images.length !== 1 ? "s" : ""} &nbsp;·&nbsp; {doneCount} upscaled
        </span>
        <Button variant="ghost" onClick={runAll} className="px-2.5 py-1 text-[10px]">
          Upscale all
        </Button>
      </div>

      <div className="flex flex-1 items-center gap-2 overflow-x-auto px-3 py-2">
        {images.map((img) => {
          const isActive = img.asset.asset_id === activeAssetId;
          return (
            <button
              key={img.asset.asset_id}
              onClick={() => setActiveAsset(img.asset.asset_id)}
              className={`group relative h-full w-[92px] shrink-0 overflow-hidden border transition-colors ${
                isActive ? "border-signal" : "border-line-soft hover:border-grey-500"
              }`}
            >
              <img
                src={img.asset.preview_url}
                alt={img.asset.filename}
                className="h-full w-full object-cover"
                draggable={false}
              />
              <span className={`absolute right-1 top-1 h-1.5 w-1.5 ${STATUS_STYLE[img.status]}`} />
              <span className="absolute inset-x-0 bottom-0 truncate bg-void/80 px-1 py-0.5 text-[9px] text-grey-300">
                {img.asset.filename}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
