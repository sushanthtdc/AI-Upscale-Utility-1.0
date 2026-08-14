"use client";

import { useStudioStore } from "@/lib/store";
import type { DnnModel } from "@/lib/types";

const PYTHON_MODELS: { value: DnnModel; label: string; note: string }[] = [
  { value: "fsrcnn", label: "FSRCNN", note: "Fast, sharp, general purpose" },
  { value: "edsr", label: "EDSR", note: "Highest quality, slowest" },
  { value: "lapsrn", label: "LapSRN", note: "Strong on fine detail" },
  { value: "espcn", label: "ESPCN", note: "Fastest, lighter detail" },
];

export function EngineSelector() {
  const {
    engine,
    setEngine,
    pythonModel,
    setPythonModel,
    pythonScale,
    setPythonScale,
    aiConfig,
    setAiConfig,
  } = useStudioStore();

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-grey-400">
        Upscaling Engine
      </p>

      <div className="grid grid-cols-2 gap-2">
        <EngineCard
          active={engine === "python"}
          title="Python Engine"
          subtitle="No API key · runs locally"
          onClick={() => setEngine("python")}
        />
        <EngineCard
          active={engine === "ai"}
          title="AI API"
          subtitle="Requires API key"
          onClick={() => setEngine("ai")}
        />
      </div>

      {engine === "python" ? (
        <div className="mt-1 flex flex-col gap-3 border border-line-soft p-3">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-wider text-grey-400">Model</p>
            <div className="grid grid-cols-2 gap-1.5">
              {PYTHON_MODELS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setPythonModel(m.value)}
                  className={`border px-2.5 py-2 text-left transition-colors ${
                    pythonModel === m.value
                      ? "border-signal bg-signal-wash/50 text-ink"
                      : "border-line text-grey-400 hover:border-grey-500"
                  }`}
                >
                  <div className="text-[12px] font-semibold">{m.label}</div>
                  <div className="text-[10px] text-grey-400">{m.note}</div>
                </button>
              ))}
            </div>
          </div>
          <ScaleControl scale={pythonScale} onChange={setPythonScale} max={4} />
          <p className="text-[11px] leading-relaxed text-grey-500">
            Runs OpenCV super-resolution (dnn_superres) on this machine using pretrained weights.
            Falls back to a Lanczos + sharpen pass automatically if model weights are absent.
          </p>
        </div>
      ) : (
        <div className="mt-1 flex flex-col gap-3 border border-line-soft p-3">
          <Field
            label="API Endpoint"
            required
            value={aiConfig.endpoint}
            placeholder="https://api.example.com/v1/upscale"
            onChange={(v) => setAiConfig({ endpoint: v })}
          />
          <Field
            label="API Key"
            required
            secret
            value={aiConfig.api_key}
            placeholder="sk-••••••••••••••••"
            onChange={(v) => setAiConfig({ api_key: v })}
          />
          <Field
            label="Model (optional)"
            value={aiConfig.model ?? ""}
            placeholder="e.g. real-esrgan-x4plus"
            onChange={(v) => setAiConfig({ model: v })}
          />
          <ScaleControl scale={aiConfig.scale} onChange={(s) => setAiConfig({ scale: s })} max={8} />
          <p className="text-[11px] leading-relaxed text-grey-500">
            Works with any REST endpoint that accepts a multipart image upload and returns an
            image, base64 payload, or hosted URL. Your key is sent only to this endpoint and is
            never stored server-side.
          </p>
        </div>
      )}
    </div>
  );
}

function EngineCard({
  active,
  title,
  subtitle,
  onClick,
}: {
  active: boolean;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-start gap-0.5 border px-3 py-3 text-left transition-colors ${
        active ? "border-signal bg-signal-wash/30" : "border-line hover:border-grey-500"
      }`}
    >
      <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
        <span
          className={`h-1.5 w-1.5 ${active ? "bg-signal" : "bg-grey-600"}`}
        />
        {title}
      </span>
      <span className="text-[11px] text-grey-400">{subtitle}</span>
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  secret,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  secret?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-grey-400">
        {label}
        {required && <span className="text-signal">*</span>}
      </span>
      <input
        type={secret ? "password" : "text"}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-line bg-surface px-2.5 py-2 text-[12px] text-ink placeholder:text-grey-600 outline-none focus:border-signal"
      />
    </label>
  );
}

function ScaleControl({
  scale,
  onChange,
  max,
}: {
  scale: number;
  onChange: (v: number) => void;
  max: number;
}) {
  const options = Array.from({ length: max - 1 }, (_, i) => i + 2).filter((n) => n <= max);
  return (
    <div>
      <p className="mb-1.5 text-[11px] uppercase tracking-wider text-grey-400">Scale Factor</p>
      <div className="flex gap-1.5">
        {options.map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`flex-1 border py-1.5 text-[12px] font-semibold tabular transition-colors ${
              scale === n ? "border-signal text-signal" : "border-line text-grey-400 hover:border-grey-500"
            }`}
          >
            {n}×
          </button>
        ))}
      </div>
    </div>
  );
}
