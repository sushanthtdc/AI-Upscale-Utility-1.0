# Image Upscale Studio

A Lightroom Classic–inspired image upscaling app. Upload multiple images, upscale
them with either a local Python/OpenCV engine (no API key) or any AI REST API of
your choice (your own key), fine-tune sharpness/detail/denoise/tone, and save the
result — with before/after dimensions and file size shown at every step.

## Stack

- **Backend** — Python, FastAPI, OpenCV (`dnn_superres`), Pillow, httpx.
- **Frontend** — Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand.
- Frontend talks to the backend through a Next.js rewrite (`/api/*` → backend),
  so there's no CORS juggling in dev and one origin to deploy in production.

## Project layout

```
backend/
  app/
    core/config.py        # env-driven settings
    models/schemas.py      # pydantic request/response models
    services/
      storage.py            # upload/result storage + metadata
      adjustments.py         # sharpness/detail/denoise/contrast/saturation
      opencv_superres.py     # local Python engine (dnn_superres + fallback)
      ai_client.py            # generic REST client for the AI engine
    routers/                # upload / upscale / file endpoints
    main.py                  # FastAPI app
  download_models.py         # fetches pretrained super-resolution weights
  requirements.txt
  Dockerfile
frontend/
  app/                      # Next.js App Router entry (single-page studio)
  components/
    upload/                  # import screen: dropzone + engine setup
    studio/                  # TopBar, Viewfinder, AdjustmentsPanel, Filmstrip
    ui/                       # Slider, Button primitives
  lib/                       # api client, zustand store, types, formatting
```

## Running it locally

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Optional but recommended: fetch pretrained super-resolution weights
# (FSRCNN / ESPCN / LapSRN). Without this step the Python engine still
# works, it just falls back to a Lanczos + sharpen upscale.
python download_models.py

uvicorn app.main:app --reload --port 8000
```

The API is now at `http://127.0.0.1:8000` (interactive docs at `/docs`).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # points the rewrite at the backend
npm run dev
```

Open `http://localhost:3000`.

### Production

- Backend: `docker build -t upscale-backend ./backend && docker run -p 8000:8000 upscale-backend`
  (the image runs `download_models.py` at build time).
- Frontend: `npm run build && npm run start`, with `NEXT_PUBLIC_API_BASE` pointed
  at wherever the backend is deployed.

## The two upscaling engines

**Python Engine (no API key).** Runs OpenCV's `dnn_superres` module locally using
pretrained FSRCNN / EDSR / ESPCN / LapSRN weights (`download_models.py`) — genuine
super-resolution, not a resize. If weights aren't present it automatically falls
back to a Lanczos resize + edge-aware sharpen pass so the feature never hard-fails.

**AI API (bring your own key).** A generic REST client — point it at any endpoint
that accepts a multipart image upload (`image`, `scale`, optional `model`) and
returns either raw image bytes, a JSON body with a base64 image field, or a JSON
body with a hosted image URL. Works with Stability AI, Replicate, or a custom
in-house upscaling service. The key is sent only to that endpoint, per request,
and is never written to disk.

## Adjustments

Applied server-side, after upscaling, in this order: denoise → detail/clarity →
sharpness → contrast → saturation. Sliders update local state only; the next
Upscale / Re-upscale click sends the current values and re-renders the result.

## Design

Black / grey / signal-orange palette, flat surfaces, 1px hairline borders, sharp
corners, tabular numerals for every metric. No illustrated logo, no gradients or
glow — intentionally closer to an industrial tool than a consumer AI app.
