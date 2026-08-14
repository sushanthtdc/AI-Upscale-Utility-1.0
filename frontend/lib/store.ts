import { create } from "zustand";
import type {
  Adjustments,
  AiEngineConfig,
  DnnModel,
  EngineType,
  StudioImage,
} from "./types";
import { DEFAULT_ADJUSTMENTS } from "./types";

export type Phase = "upload" | "studio";

interface StudioState {
  phase: Phase;
  images: StudioImage[];
  activeAssetId: string | null;
  engine: EngineType;
  pythonModel: DnnModel;
  pythonScale: number;
  aiConfig: AiEngineConfig;
  adjustments: Record<string, Adjustments>; // per asset_id
  compareSplit: number; // 0-100, viewfinder before/after slider position

  setPhase: (p: Phase) => void;
  setImages: (images: StudioImage[]) => void;
  addImages: (images: StudioImage[]) => void;
  updateImage: (assetId: string, patch: Partial<StudioImage>) => void;
  setActiveAsset: (assetId: string) => void;
  setEngine: (e: EngineType) => void;
  setPythonModel: (m: DnnModel) => void;
  setPythonScale: (s: number) => void;
  setAiConfig: (c: Partial<AiEngineConfig>) => void;
  setAdjustment: (assetId: string, patch: Partial<Adjustments>) => void;
  getAdjustments: (assetId: string) => Adjustments;
  setCompareSplit: (v: number) => void;
  reset: () => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  phase: "upload",
  images: [],
  activeAssetId: null,
  engine: "python",
  pythonModel: "fsrcnn",
  pythonScale: 4,
  aiConfig: {
    endpoint: "",
    api_key: "",
    model: "",
    auth_header: "Authorization",
    auth_scheme: "Bearer",
    scale: 4,
  },
  adjustments: {},
  compareSplit: 50,

  setPhase: (phase) => set({ phase }),
  setImages: (images) => set({ images }),
  addImages: (newImages) =>
    set((s) => ({
      images: [...s.images, ...newImages],
      activeAssetId: s.activeAssetId ?? newImages[0]?.asset.asset_id ?? null,
    })),
  updateImage: (assetId, patch) =>
    set((s) => ({
      images: s.images.map((img) =>
        img.asset.asset_id === assetId ? { ...img, ...patch } : img
      ),
    })),
  setActiveAsset: (assetId) => set({ activeAssetId: assetId, compareSplit: 50 }),
  setEngine: (engine) => set({ engine }),
  setPythonModel: (pythonModel) => set({ pythonModel }),
  setPythonScale: (pythonScale) => set({ pythonScale }),
  setAiConfig: (patch) => set((s) => ({ aiConfig: { ...s.aiConfig, ...patch } })),
  setAdjustment: (assetId, patch) =>
    set((s) => ({
      adjustments: {
        ...s.adjustments,
        [assetId]: { ...(s.adjustments[assetId] ?? DEFAULT_ADJUSTMENTS), ...patch },
      },
    })),
  getAdjustments: (assetId) => get().adjustments[assetId] ?? DEFAULT_ADJUSTMENTS,
  setCompareSplit: (compareSplit) => set({ compareSplit }),
  reset: () =>
    set({
      phase: "upload",
      images: [],
      activeAssetId: null,
      adjustments: {},
      compareSplit: 50,
    }),
}));
