"use client";

import { useCallback } from "react";
import { useStudioStore } from "./store";
import { requestUpscale } from "./api";

export function useUpscale() {
  const {
    images,
    engine,
    pythonModel,
    pythonScale,
    aiConfig,
    getAdjustments,
    updateImage,
  } = useStudioStore();

  const runOne = useCallback(
    async (assetId: string) => {
      updateImage(assetId, { status: "processing", error: undefined });
      try {
        const result = await requestUpscale({
          asset_id: assetId,
          engine,
          adjustments: getAdjustments(assetId),
          python_config: engine === "python" ? { model: pythonModel, scale: pythonScale } : undefined,
          ai_config: engine === "ai" ? aiConfig : undefined,
        });
        updateImage(assetId, { status: "done", result });
      } catch (e) {
        updateImage(assetId, {
          status: "error",
          error: e instanceof Error ? e.message : "Upscale failed",
        });
      }
    },
    [engine, pythonModel, pythonScale, aiConfig, getAdjustments, updateImage]
  );

  const runAll = useCallback(async () => {
    for (const img of images) {
      // eslint-disable-next-line no-await-in-loop
      await runOne(img.asset.asset_id);
    }
  }, [images, runOne]);

  return { runOne, runAll };
}
