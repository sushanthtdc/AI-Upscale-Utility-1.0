"use client";

interface CompareSliderProps {
  beforeSrc: string;
  afterSrc: string | null;
  split: number;
  onSplitChange: (v: number) => void;
}

export function CompareSlider({ beforeSrc, afterSrc, split, onSplitChange }: CompareSliderProps) {
  const hasAfter = Boolean(afterSrc);

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-black">
      {/* AFTER (base layer, full width) */}
      <img
        src={afterSrc ?? beforeSrc}
        alt="After upscale"
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />

      {/* BEFORE (clipped overlay) */}
      {hasAfter && (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <img
            src={beforeSrc}
            alt="Before upscale"
            className="absolute inset-0 h-full w-full object-contain"
            draggable={false}
          />
        </div>
      )}

      {hasAfter && (
        <>
          {/* divider line + handle */}
          <div
            className="pointer-events-none absolute inset-y-0 w-px bg-signal"
            style={{ left: `${split}%` }}
          >
            <div className="absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-signal">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="2">
                <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" strokeLinecap="square" />
              </svg>
            </div>
          </div>

          <input
            type="range"
            className="compare-rail"
            min={0}
            max={100}
            value={split}
            onChange={(e) => onSplitChange(Number(e.target.value))}
            aria-label="Before/after comparison position"
          />

          <span className="pointer-events-none absolute left-3 top-3 border border-line-soft bg-void/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-grey-300">
            Before
          </span>
          <span className="pointer-events-none absolute right-3 top-3 border border-signal bg-void/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-signal">
            After
          </span>
        </>
      )}
    </div>
  );
}
