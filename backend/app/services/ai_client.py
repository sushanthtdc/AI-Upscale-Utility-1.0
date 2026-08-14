"""Generic remote AI upscaling client.

Rather than hard-coding one vendor, this posts the image (multipart) plus
scale/model to whatever REST endpoint the user configures in the UI, using
their own API key. It supports the two response shapes almost every
image-generation/upscaling API uses today:

  1. `Content-Type: image/*` -> the raw upscaled image bytes.
  2. `Content-Type: application/json` with a base64 field (`image`,
     `image_base64`, `output`, or `data[0].b64_json`) or a hosted URL field
     (`image_url`, `url`, or `output[0]`) that we then fetch.

The API key never leaves this backend request except to the endpoint the
user themselves configured -- it is not logged and is not persisted beyond
the single request.
"""
from __future__ import annotations

import base64
import io

import httpx
from PIL import Image

from app.core.config import settings
from app.models.schemas import AiEngineConfig


class AiUpscaleError(RuntimeError):
    pass


async def upscale_via_ai(image: Image.Image, config: AiEngineConfig) -> Image.Image:
    buf = io.BytesIO()
    image.save(buf, format="PNG")
    buf.seek(0)

    headers = {}
    if config.api_key:
        headers[config.auth_header] = f"{config.auth_scheme} {config.api_key}".strip()

    data = {"scale": str(config.scale)}
    if config.model:
        data["model"] = config.model

    files = {"image": ("input.png", buf.getvalue(), "image/png")}

    async with httpx.AsyncClient(timeout=settings.ai_request_timeout_seconds) as client:
        try:
            resp = await client.post(config.endpoint, headers=headers, data=data, files=files)
        except httpx.RequestError as exc:
            raise AiUpscaleError(f"Could not reach AI endpoint: {exc}") from exc

    if resp.status_code >= 400:
        raise AiUpscaleError(f"AI endpoint returned {resp.status_code}: {resp.text[:300]}")

    content_type = resp.headers.get("content-type", "")

    if content_type.startswith("image/"):
        return Image.open(io.BytesIO(resp.content)).convert("RGB")

    if "json" in content_type:
        payload = resp.json()
        b64 = _find_base64(payload)
        if b64:
            return Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")

        url = _find_url(payload)
        if url:
            async with httpx.AsyncClient(timeout=settings.ai_request_timeout_seconds) as client:
                img_resp = await client.get(url)
            if img_resp.status_code >= 400:
                raise AiUpscaleError(f"Could not fetch result image from {url}")
            return Image.open(io.BytesIO(img_resp.content)).convert("RGB")

        raise AiUpscaleError("AI endpoint returned JSON but no recognizable image field")

    # Last resort: try to decode the raw bytes as an image anyway.
    try:
        return Image.open(io.BytesIO(resp.content)).convert("RGB")
    except Exception as exc:  # noqa: BLE001
        raise AiUpscaleError("AI endpoint returned an unrecognized response format") from exc


def _find_base64(payload: dict) -> str | None:
    for key in ("image", "image_base64", "b64_json", "output"):
        val = payload.get(key)
        if isinstance(val, str) and len(val) > 100:
            return val
    data = payload.get("data")
    if isinstance(data, list) and data and isinstance(data[0], dict):
        val = data[0].get("b64_json")
        if isinstance(val, str):
            return val
    return None


def _find_url(payload: dict) -> str | None:
    for key in ("image_url", "url"):
        val = payload.get(key)
        if isinstance(val, str) and val.startswith("http"):
            return val
    output = payload.get("output")
    if isinstance(output, list) and output and isinstance(output[0], str):
        return output[0]
    return None
