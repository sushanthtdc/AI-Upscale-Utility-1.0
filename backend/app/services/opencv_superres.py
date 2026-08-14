"""Local, no-API-key upscaling engine.

Primary path: OpenCV's `dnn_superres` module running a pretrained
super-resolution network (FSRCNN / EDSR / ESPCN / LapSRN). These are small,
CPU-friendly neural nets that produce noticeably better results than a plain
resize, without needing any external service or API key.

Fallback path: if the model weights are not present on disk (see
`download_models.py` / README for how to fetch them), we degrade gracefully
to a high-quality classical pipeline (Lanczos resize + edge-aware detail
boost) so the feature still works out of the box.
"""
from __future__ import annotations

import logging
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from app.core.config import settings
from app.models.schemas import DnnModel

logger = logging.getLogger("upscale.python_engine")

# model short-name -> (cv2 algorithm name, filename template)
_MODEL_MAP: dict[DnnModel, tuple[str, str]] = {
    DnnModel.fsrcnn: ("fsrcnn", "FSRCNN_x{scale}.pb"),
    DnnModel.edsr: ("edsr", "EDSR_x{scale}.pb"),
    DnnModel.espcn: ("espcn", "ESPCN_x{scale}.pb"),
    DnnModel.lapsrn: ("lapsrn", "LapSRN_x{scale}.pb"),
}


def model_path(model: DnnModel, scale: int) -> Path:
    _, template = _MODEL_MAP[model]
    return settings.models_dir / template.format(scale=scale)


@lru_cache(maxsize=8)
def _load_sr(model: DnnModel, scale: int) -> "cv2.dnn_superres_DnnSuperResImpl | None":
    path = model_path(model, scale)
    if not path.exists():
        logger.warning("Super-res model %s not found at %s, falling back to classical upscale", model, path)
        return None
    algo_name, _ = _MODEL_MAP[model]
    sr = cv2.dnn_superres.DnnSuperResImpl_create()
    sr.readModel(str(path))
    sr.setModel(algo_name, scale)
    return sr


def _classical_upscale(cv_img: np.ndarray, scale: int) -> np.ndarray:
    """High quality fallback used only when DNN weights are unavailable:
    Lanczos resize followed by a mild edge-aware sharpen so results still
    look intentional rather than just "blown up"."""
    h, w = cv_img.shape[:2]
    resized = cv2.resize(cv_img, (w * scale, h * scale), interpolation=cv2.INTER_LANCZOS4)
    blurred = cv2.GaussianBlur(resized, (0, 0), sigmaX=1.4)
    sharpened = cv2.addWeighted(resized, 1.35, blurred, -0.35, 0)
    return np.clip(sharpened, 0, 255).astype(np.uint8)


def upscale(image: Image.Image, model: DnnModel, scale: int) -> tuple[Image.Image, bool]:
    """Returns (upscaled_image, used_dnn_model)."""
    rgb = np.array(image.convert("RGB"))
    cv_img = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

    sr = _load_sr(model, scale)
    if sr is not None:
        try:
            out = sr.upsample(cv_img)
            used_dnn = True
        except Exception:  # noqa: BLE001 - defensive: never let a bad model crash the request
            logger.exception("dnn_superres upsample failed, falling back to classical upscale")
            out = _classical_upscale(cv_img, scale)
            used_dnn = False
    else:
        out = _classical_upscale(cv_img, scale)
        used_dnn = False

    out_rgb = cv2.cvtColor(out, cv2.COLOR_BGR2RGB)
    return Image.fromarray(out_rgb), used_dnn
