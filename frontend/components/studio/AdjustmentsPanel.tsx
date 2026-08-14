"use client";

import { Slider } from "@/components/ui/Slider";
import { useStudioStore } from "@/lib/store";
import { DEFAULT_ADJUSTMENTS } from "@/lib/types";

export function AdjustmentsPanel() {
  const { activeAssetId, getAdjustments, setAdjustment, engine, pythonModel, pythonScale, aiConfig, setPhase } =
    useStudioStore();

  if (!activeAssetId) {
    return <aside className="w-[320px] shrink-0 border-l border-line bg-panel" />;
  }

  const adj = getAdjustments(activeAssetId);
  const set = (patch: Partial<typeof adj>) => setAdjustment(activeAssetId, patch);

  return (
    <aside className="flex w-[320px] shrink-0 flex-col overflow-y-auto border-l border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-grey-300">
          Adjustments
        </span>
        <button
          onClick={() => setAdjustment(activeAssetId, DEFAULT_ADJUSTMENTS)}
          className="text-[10px] uppercase tracking-wider text-grey-500 hover:text-signal"
        >
          Reset all
        </button>
      </div>

      <div className="border-b border-line px-4 py-3">
        <SectionLabel>Detail</SectionLabel>
        <Slider
          label="Sharpness"
          value={adj.sharpness}
          onChange={(v) => set({ sharpness: v })}
          onReset={() => set({ sharpness: DEFAULT_ADJUSTMENTS.sharpness })}
        />
        <Slider
          label="Detail / Clarity"
          value={adj.detail}
          onChange={(v) => set({ detail: v })}
          onReset={() => set({ detail: DEFAULT_ADJUSTMENTS.detail })}
        />
        <Slider
          label="Denoise"
          value={adj.denoise}
          onChange={(v) => set({ denoise: v })}
          onReset={() => set({ denoise: DEFAULT_ADJUSTMENTS.denoise })}
        />
      </div>

      <div className="border-b border-line px-4 py-3">
        <SectionLabel>Tone</SectionLabel>
        <Slider
          label="Contrast"
          value={adj.contrast}
          min={-100}
          max={100}
          onChange={(v) => set({ contrast: v })}
          onReset={() => set({ contrast: DEFAULT_ADJUSTMENTS.contrast })}
        />
        <Slider
          label="Saturation"
          value={adj.saturation}
          min={-100}
          max={100}
          onChange={(v) => set({ saturation: v })}
          onReset={() => set({ saturation: DEFAULT_ADJUSTMENTS.saturation })}
        />
      </div>

      <div className="border-b border-line px-4 py-3">
        <SectionLabel>Engine</SectionLabel>
        <div className="flex items-center justify-between py-1">
          <span className="text-[12px] text-grey-300">
            {engine === "python" ? `Python · ${pythonModel.toUpperCase()}` : "AI API"}
          </span>
          <span className="tabular text-[12px] text-signal">
            {engine === "python" ? pythonScale : aiConfig.scale}×
          </span>
        </div>
        <button
          onClick={() => setPhase("upload")}
          className="mt-1.5 text-[11px] uppercase tracking-wider text-grey-500 hover:text-signal"
        >
          Change engine / add files →
        </button>
      </div>

      <p className="px-4 py-3 text-[11px] leading-relaxed text-grey-500">
        Adjustments apply the next time you click Upscale / Re-upscale on this image.
      </p>
    </aside>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-grey-500">
      {children}
    </p>
  );
}
