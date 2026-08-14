"use client";

import { useCallback, useRef, useState } from "react";

interface DropzoneProps {
  onFiles: (files: File[]) => void;
}

const ACCEPT = ".jpg,.jpeg,.png,.webp,.bmp,.tiff,.tif";

export function Dropzone({ onFiles }: DropzoneProps) {
  const [isOver, setIsOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (list: FileList | null) => {
      if (!list) return;
      onFiles(Array.from(list));
    },
    [onFiles]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`relative flex h-full min-h-[360px] w-full cursor-pointer flex-col items-center justify-center border transition-colors duration-150 ${
        isOver ? "border-signal bg-signal-wash/40" : "border-line hover:border-grey-500"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="pointer-events-none flex flex-col items-center gap-4 px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center border border-line-soft">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-signal">
            <path d="M12 19V5M12 5L6 11M12 5l6 6" strokeLinecap="square" strokeLinejoin="miter" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-ink">
            Drop images here
          </p>
          <p className="mt-1.5 text-xs text-grey-400">
            or click to browse &nbsp;·&nbsp; JPG, PNG, WEBP, BMP, TIFF &nbsp;·&nbsp; multiple files supported
          </p>
        </div>
      </div>
    </div>
  );
}
