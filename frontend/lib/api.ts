import type {
  Adjustments,
  AiEngineConfig,
  EngineType,
  PythonEngineConfig,
  UploadedAsset,
  UpscaleResult,
} from "./types";

async function parseOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function uploadImages(files: File[]): Promise<UploadedAsset[]> {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await parseOrThrow<{ assets: UploadedAsset[] }>(res);
  return data.assets;
}

export async function requestUpscale(params: {
  asset_id: string;
  engine: EngineType;
  adjustments: Adjustments;
  python_config?: PythonEngineConfig;
  ai_config?: AiEngineConfig;
}): Promise<UpscaleResult> {
  const res = await fetch("/api/upscale", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return parseOrThrow<UpscaleResult>(res);
}
