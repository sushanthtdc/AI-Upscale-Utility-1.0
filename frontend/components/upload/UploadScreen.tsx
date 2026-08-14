"use client";

import { useMemo, useState } from "react";
import { Dropzone } from "./Dropzone";
import { EngineSelector } from "./EngineSelector";
import { Button } from "@/components/ui/Button";
import { useStudioStore } from "@/lib/store";
import { uploadImages } from "@/lib/api";
import { formatBytes } from "@/lib/format";

export function UploadScreen() {
  const [pending, setPending] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { engine, aiConfig, addImages, setPhase } = useStudioStore();

  const canStart = useMemo(() => {
    if (pending.length === 0) return false;
    if (engine === "ai") return aiConfig.endpoint.trim() !== "" && aiConfig.api_key.trim() !== "";
    return true;
  }, [pending, engine, aiConfig]);

  function addFiles(files: File[]) {
    const images = files.filter((f) => f.type.startsWith("image/"));
    setPending((prev) => {
      const existingNames = new Set(prev.map((f) => f.name + f.size));
      const fresh = images.filter((f) => !existingNames.has(f.name + f.size));
      return [...prev, ...fresh];
    });
  }

  function removeFile(idx: number) {
    setPending((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleStart() {
    setError(null);
    setBusy(true);
    try {
      const assets = await uploadImages(pending);
      addImages(
        assets.map((asset) => ({
          asset,
          status: "queued" as const,
        }))
      );
      setPhase("studio");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-screen w-full flex-col bg-void">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-6">
        <div>
          <h1 className="text-[13px] font-semibold uppercase tracking-[0.15em] text-ink">
            Image Upscale Studio
          </h1>
        </div>
        <div className="text-[11px] uppercase tracking-wider text-grey-500">
          Step 01 &nbsp;/&nbsp; Import
        </div>
      </header>

      <div className="grid flex-1 grid-cols-[1fr_360px] overflow-hidden">
        <div className="flex flex-col gap-4 overflow-y-auto p-8">
          <Dropzone onFiles={addFiles} />

          {pending.length > 0 && (
            <div className="border border-line-soft">
              <div className="flex items-center justify-between border-b border-line-soft px-4 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-grey-300">
                  {pending.length} file{pending.length > 1 ? "s" : ""} selected
                </span>
                <button
                  onClick={() => setPending([])}
                  className="text-[11px] uppercase tracking-wider text-grey-500 hover:text-signal"
                >
                  Clear all
                </button>
              </div>
              <ul className="max-h-64 divide-y divide-line-soft overflow-y-auto">
                {pending.map((file, idx) => (
                  <li key={file.name + file.size} className="flex items-center justify-between px-4 py-2">
                    <span className="truncate pr-3 text-[12px] text-grey-200">{file.name}</span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="tabular text-[11px] text-grey-500">{formatBytes(file.size)}</span>
                      <button
                        onClick={() => removeFile(idx)}
                        className="text-[11px] text-grey-600 hover:text-signal"
                        aria-label={`Remove ${file.name}`}
                      >
                        ✕
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside className="flex flex-col justify-between overflow-y-auto border-l border-line bg-panel p-5">
          <EngineSelector />

          <div className="mt-6 flex flex-col gap-2">
            {error && (
              <p className="border border-signal-dim bg-signal-wash/40 px-3 py-2 text-[11px] text-signal-bright">
                {error}
              </p>
            )}
            <Button
              variant="primary"
              className="w-full py-3"
              disabled={!canStart || busy}
              onClick={handleStart}
            >
              {busy ? "Uploading…" : `Continue to Studio (${pending.length})`}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
