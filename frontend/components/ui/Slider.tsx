"use client";

interface SliderProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  onReset?: () => void;
  suffix?: string;
}

export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  onReset,
  suffix = "",
}: SliderProps) {
  return (
    <div className="group py-2.5">
      <div className="mb-1.5 flex items-center justify-between">
        <button
          type="button"
          onDoubleClick={onReset}
          title="Double-click to reset"
          className="text-[11px] font-medium uppercase tracking-wider text-grey-300 hover:text-ink"
        >
          {label}
        </button>
        <span className="tabular text-[11px] text-grey-400 group-hover:text-signal">
          {value > 0 && min < 0 ? "+" : ""}
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        className="rail"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
