"""Post-upscale adjustment pipeline: sharpness / detail / denoise / contrast /
saturation sliders from the right-hand panel, applied with OpenCV + PIL.

Every slider is 0-100 (contrast/saturation are -100..100) and is mapped onto
a sane real-world range so the UI can stay simple while the underlying math
stays perceptually smooth.
"""
from __future__ import annotations

import cv2
import numpy as np
from PIL import Image, ImageEnhance

from app.models.schemas import Adjustments


def _pil_to_cv(img: Image.Image) -> np.ndarray:
    arr = np.array(img.convert("RGB"))
    return cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)


def _cv_to_pil(arr: np.ndarray) -> Image.Image:
    rgb = cv2.cvtColor(arr, cv2.COLOR_BGR2RGB)
    return Image.fromarray(rgb)


def _apply_denoise(cv_img: np.ndarray, amount: int) -> np.ndarray:
    if amount <= 0:
        return cv_img
    # h scales 0-100 -> 0-15 (fastNlMeans strength). Kept modest so detail survives.
    h = max(1, round((amount / 100) * 15))
    return cv2.fastNlMeansDenoisingColored(cv_img, None, h, h, 7, 21)


def _apply_sharpness(cv_img: np.ndarray, amount: int) -> np.ndarray:
    if amount <= 0:
        return cv_img
    # Unsharp mask: blend original with a blurred version, amplified by amount.
    blurred = cv2.GaussianBlur(cv_img, (0, 0), sigmaX=2.2)
    strength = amount / 100 * 1.8  # 0 - 1.8
    sharpened = cv2.addWeighted(cv_img, 1 + strength, blurred, -strength, 0)
    return np.clip(sharpened, 0, 255).astype(np.uint8)


def _apply_detail(cv_img: np.ndarray, amount: int) -> np.ndarray:
    """Local-contrast / clarity boost using a high-pass overlay (distinct from
    global sharpness: emphasises mid-frequency texture, e.g. skin/fabric)."""
    if amount <= 0:
        return cv_img
    blurred = cv2.GaussianBlur(cv_img, (0, 0), sigmaX=8)
    high_pass = cv2.subtract(cv_img, blurred)
    strength = amount / 100 * 1.2
    boosted = cv2.addWeighted(cv_img, 1.0, high_pass, strength, 0)
    return np.clip(boosted, 0, 255).astype(np.uint8)


def apply_adjustments(image: Image.Image, adj: Adjustments) -> Image.Image:
    cv_img = _pil_to_cv(image)

    # Order matters: denoise first (so sharpen/detail don't amplify noise),
    # then detail, then sharpness, then tone (contrast/saturation) last.
    cv_img = _apply_denoise(cv_img, adj.denoise)
    cv_img = _apply_detail(cv_img, adj.detail)
    cv_img = _apply_sharpness(cv_img, adj.sharpness)

    out = _cv_to_pil(cv_img)

    if adj.contrast != 0:
        factor = 1 + (adj.contrast / 100)
        out = ImageEnhance.Contrast(out).enhance(max(factor, 0.0))

    if adj.saturation != 0:
        factor = 1 + (adj.saturation / 100)
        out = ImageEnhance.Color(out).enhance(max(factor, 0.0))

    return out
