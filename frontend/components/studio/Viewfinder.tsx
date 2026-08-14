"use client";

import { useStudioStore } from "@/lib/store";
import { useUpscale } from "@/lib/useUpscale";
import { CompareSlider } from "./CompareSlider";
import { Button } from "@/components/ui/Button";
import { formatBytes, formatDims, percentChange } from "@/lib/format";

export function Viewfinder() {
  const { images, activeAssetId, compareSplit, setCompareSplit } = useStudioStore();
  const { runOne } = useUpscale();

  const active = images.find((i) => i.asset.asset_id === activeAssetId);

  if (!active) {
    return (
      <div className="flex flex-1 items-center justify-center bg-surface">
        <p className="text-[12px] uppercase tracking-wider text-grey-500">No image selected</p>
      </div>
    );
  }

  const { asset, status, result, error } = active;
  const isProcessing = status === "processing";

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-surface">
      {/* toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-line px-4">
        <span className="truncate text-[12px] text-grey-300">{asset.filename}</span>

        <div className="flex items-center gap-4">
          {result && (
            <div className="flex items-center gap-3 text-[11px]">
              <MetaPair
                label="Before"
                dims={formatDims(result.before.width, result.before.height)}
                size={formatBytes(result.before.size_bytes)}
              />
              <span className="text-grey-600">→</span>
              <MetaPair
                label="After"
                dims={formatDims(result.after.width, result.after.height)}
                size={formatBytes(result.after.size_bytes)}
                highlight
              />
              <span className="tabular text-grey-500">
                {percentChange(result.before.size_bytes, result.after.size_bytes)} size ·{" "}
                {result.processing_ms}ms
              </span>
            </div>
          )}

          <Button
            variant="primary"
            disabled={isProcessing}
            onClick={() => runOne(asset.asset_id)}
          >
            {isProcessing ? "Processing…" : result ? "Re-upscale" : "Upscale"}
          </Button>
        </div>
      </div>

      {/* canvas */}
      <div className="relative flex-1">
        <CompareSlider
          beforeSrc={asset.preview_url}
          afterSrc={result?.preview_url ?? null}
          split={compareSplit}
          onSplitChange={setCompareSplit}
        />

        {isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center bg-void/60">
            <div className="flex items-center gap-2.5 border border-line-soft bg-panel px-4 py-2.5">
              <span className="h-2 w-2 animate-pulse bg-signal" />
              <span className="text-[11px] uppercase tracking-wider text-grey-300">
                Upscaling…
              </span>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center">
            <div className="border border-signal-dim bg-void/90 px-4 py-2 text-[11px] text-signal-bright">
              {error ?? "Upscale failed"}
            </div>
          </div>
        )}

        {!result && !isProcessing && status !== "error" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
            <div className="border border-line-soft bg-void/70 px-3 py-1.5 text-[11px] uppercase tracking-wider text-grey-400">
              Not upscaled yet — click Upscale
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MetaPair({
  label,
  dims,
  size,
  highlight,
}: {
  label: string;
  dims: string;
  size: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col items-end leading-tight">
      <span className="text-[9px] uppercase tracking-wider text-grey-500">{label}</span>
      <span className={`tabular text-[11px] ${highlight ? "text-signal" : "text-grey-300"}`}>
        {dims} <span className="text-grey-500">·</span> {size}
      </span>
    </div>
  );
}
