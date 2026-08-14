"use client";

import { useStudioStore } from "@/lib/store";
import { Button } from "@/components/ui/Button";

export function TopBar() {
  const { images, activeAssetId, setPhase, reset } = useStudioStore();
  const active = images.find((i) => i.asset.asset_id === activeAssetId);

  function handleSave() {
    if (!active?.result) return;
    const link = document.createElement("a");
    link.href = active.result.download_url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleSaveAll() {
    images
      .filter((i) => i.result)
      .forEach((i, idx) => {
        setTimeout(() => {
          const link = document.createElement("a");
          link.href = i.result!.download_url;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, idx * 250);
      });
  }

  const anyDone = images.some((i) => i.result);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-void px-5">
      <div className="flex items-center gap-4">
        <h1 className="text-[13px] font-semibold uppercase tracking-[0.15em] text-ink">
          Image Upscale Studio
        </h1>
        <button
          onClick={() => setPhase("upload")}
          className="text-[11px] uppercase tracking-wider text-grey-500 hover:text-signal"
        >
          + Add files
        </button>
        <button
          onClick={reset}
          className="text-[11px] uppercase tracking-wider text-grey-500 hover:text-signal"
        >
          New session
        </button>
      </div>

      <div className="flex items-center gap-2">
        {images.length > 1 && (
          <Button variant="ghost" disabled={!anyDone} onClick={handleSaveAll}>
            Save all
          </Button>
        )}
        <Button variant="primary" disabled={!active?.result} onClick={handleSave}>
          Save
        </Button>
      </div>
    </header>
  );
}
