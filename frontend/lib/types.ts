export type EngineType = "python" | "ai";

export type DnnModel = "fsrcnn" | "edsr" | "lapsrn" | "espcn";

export interface ImageInfo {
  width: number;
  height: number;
  size_bytes: number;
  format: string;
}

export interface UploadedAsset {
  asset_id: string;
  filename: string;
  info: ImageInfo;
  preview_url: string;
}

export interface Adjustments {
  sharpness: number;
  detail: number;
  denoise: number;
  contrast: number;
  saturation: number;
}

export const DEFAULT_ADJUSTMENTS: Adjustments = {
  sharpness: 25,
  detail: 15,
  denoise: 0,
  contrast: 0,
  saturation: 0,
};

export interface AiEngineConfig {
  endpoint: string;
  api_key: string;
  model?: string;
  auth_header: string;
  auth_scheme: string;
  scale: number;
}

export interface PythonEngineConfig {
  model: DnnModel;
  scale: number;
}

export interface UpscaleResult {
  asset_id: string;
  result_id: string;
  before: ImageInfo;
  after: ImageInfo;
  preview_url: string;
  download_url: string;
  engine_used: EngineType;
  processing_ms: number;
}

/** Client-side view of one image moving through the studio pipeline. */
export interface StudioImage {
  asset: UploadedAsset;
  status: "queued" | "processing" | "done" | "error";
  result?: UpscaleResult;
  error?: string;
}
