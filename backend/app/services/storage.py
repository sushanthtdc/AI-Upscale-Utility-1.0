"""Asset storage: keeps uploaded originals and generated results on disk and
tracks their metadata in memory (a real deployment would swap this in-memory
index for Redis/Postgres, but the file layout underneath does not change).
"""
from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from pathlib import Path
from threading import Lock
from typing import Optional

from PIL import Image

from app.core.config import settings
from app.models.schemas import ImageInfo


@dataclass
class Asset:
    asset_id: str
    original_filename: str
    path: Path
    info: ImageInfo


@dataclass
class Result:
    result_id: str
    asset_id: str
    path: Path
    info: ImageInfo


class AssetStore:
    """Thread-safe in-memory index of assets/results backed by files on disk."""

    def __init__(self) -> None:
        self._assets: dict[str, Asset] = {}
        self._results: dict[str, Result] = {}
        self._lock = Lock()

    # -- assets ---------------------------------------------------------
    def save_upload(self, filename: str, data: bytes) -> Asset:
        asset_id = uuid.uuid4().hex
        ext = Path(filename).suffix.lower() or ".jpg"
        dest = settings.upload_dir / f"{asset_id}{ext}"
        dest.write_bytes(data)
        info = read_image_info(dest)
        asset = Asset(asset_id=asset_id, original_filename=filename, path=dest, info=info)
        with self._lock:
            self._assets[asset_id] = asset
        return asset

    def get_asset(self, asset_id: str) -> Optional[Asset]:
        return self._assets.get(asset_id)

    # -- results ----------------------------------------------------------
    def save_result(self, asset_id: str, image: Image.Image, ext: str = ".png") -> Result:
        result_id = uuid.uuid4().hex
        dest = settings.results_dir / f"{result_id}{ext}"
        save_kwargs = {}
        if ext.lower() in (".jpg", ".jpeg"):
            image = image.convert("RGB")
            save_kwargs["quality"] = 95
        image.save(dest, **save_kwargs)
        info = read_image_info(dest)
        result = Result(result_id=result_id, asset_id=asset_id, path=dest, info=info)
        with self._lock:
            self._results[result_id] = result
        return result

    def get_result(self, result_id: str) -> Optional[Result]:
        return self._results.get(result_id)


def read_image_info(path: Path) -> ImageInfo:
    size_bytes = path.stat().st_size
    with Image.open(path) as img:
        width, height = img.size
        fmt = (img.format or path.suffix.replace(".", "")).upper()
    return ImageInfo(width=width, height=height, size_bytes=size_bytes, format=fmt)


# Process-wide singleton store
store = AssetStore()
