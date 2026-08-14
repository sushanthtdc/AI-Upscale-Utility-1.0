#!/usr/bin/env python3
"""Downloads pretrained OpenCV `dnn_superres` model weights used by the
Python upscaling engine. Safe to re-run (skips files already present).

Usage:
    python download_models.py            # downloads the default set
    python download_models.py --all      # downloads every model/scale

The service works without this step too -- it just falls back to a
classical Lanczos+sharpen upscale until real weights are present.
"""
from __future__ import annotations

import argparse
import sys
import urllib.request
from pathlib import Path

MODELS_DIR = Path(__file__).parent / "storage" / "models"

# Known-good raw hosting locations for each OpenCV-compatible SR model.
SOURCES = {
    ("fsrcnn", 2): "https://raw.githubusercontent.com/Saafke/FSRCNN_Tensorflow/master/models/FSRCNN_x2.pb",
    ("fsrcnn", 3): "https://raw.githubusercontent.com/Saafke/FSRCNN_Tensorflow/master/models/FSRCNN_x3.pb",
    ("fsrcnn", 4): "https://raw.githubusercontent.com/Saafke/FSRCNN_Tensorflow/master/models/FSRCNN_x4.pb",
    ("espcn", 2): "https://raw.githubusercontent.com/fannymonori/TF-ESPCN/master/export/ESPCN_x2.pb",
    ("espcn", 3): "https://raw.githubusercontent.com/fannymonori/TF-ESPCN/master/export/ESPCN_x3.pb",
    ("espcn", 4): "https://raw.githubusercontent.com/fannymonori/TF-ESPCN/master/export/ESPCN_x4.pb",
    ("lapsrn", 2): "https://raw.githubusercontent.com/fannymonori/TF-LAPSRN/master/export/LapSRN_x2.pb",
    ("lapsrn", 4): "https://raw.githubusercontent.com/fannymonori/TF-LAPSRN/master/export/LapSRN_x4.pb",
    ("edsr", 2): "https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x2.pb",
    ("edsr", 3): "https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x3.pb",
    ("edsr", 4): "https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x4.pb",
}

DEFAULT_SET = [("fsrcnn", 2), ("fsrcnn", 3), ("fsrcnn", 4), ("espcn", 2), ("lapsrn", 4)]

NAME_TEMPLATE = {
    "fsrcnn": "FSRCNN_x{scale}.pb",
    "espcn": "ESPCN_x{scale}.pb",
    "lapsrn": "LapSRN_x{scale}.pb",
    "edsr": "EDSR_x{scale}.pb",
}


def download(model: str, scale: int) -> None:
    url = SOURCES[(model, scale)]
    dest = MODELS_DIR / NAME_TEMPLATE[model].format(scale=scale)
    if dest.exists():
        print(f"[skip] {dest.name} already present")
        return
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    print(f"[fetch] {model} x{scale} -> {dest.name}")
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as resp, open(dest, "wb") as out:
            out.write(resp.read())
    except Exception as exc:  # noqa: BLE001
        print(f"  ! failed to download {url}: {exc}", file=sys.stderr)
        if dest.exists():
            dest.unlink()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--all", action="store_true", help="download every known model/scale combination")
    args = parser.parse_args()

    targets = list(SOURCES.keys()) if args.all else DEFAULT_SET
    for model, scale in targets:
        download(model, scale)

    print("\nDone. Models present in:", MODELS_DIR)


if __name__ == "__main__":
    main()
