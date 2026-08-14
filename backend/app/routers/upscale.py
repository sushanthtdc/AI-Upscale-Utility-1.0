from __future__ import annotations

import time

from fastapi import APIRouter, HTTPException

from app.models.schemas import EngineType, UpscaleRequest, UpscaleResult
from app.services import opencv_superres
from app.services.adjustments import apply_adjustments
from app.services.ai_client import AiUpscaleError, upscale_via_ai
from app.services.storage import store
from PIL import Image

router = APIRouter(prefix="/api", tags=["upscale"])


@router.post("/upscale", response_model=UpscaleResult)
async def upscale_image(req: UpscaleRequest) -> UpscaleResult:
    asset = store.get_asset(req.asset_id)
    if asset is None:
        raise HTTPException(status_code=404, detail="Asset not found. Upload it first.")

    started = time.perf_counter()
    image = Image.open(asset.path).convert("RGB")

    if req.engine == EngineType.python:
        model = req.python_config.model if req.python_config else opencv_superres.DnnModel.fsrcnn
        scale = req.python_config.scale if req.python_config else 4
        upscaled, _used_dnn = opencv_superres.upscale(image, model, scale)
    elif req.engine == EngineType.ai:
        if req.ai_config is None:
            raise HTTPException(status_code=400, detail="ai_config (endpoint + api_key) is required for the AI engine")
        try:
            upscaled = await upscale_via_ai(image, req.ai_config)
        except AiUpscaleError as exc:
            raise HTTPException(status_code=502, detail=str(exc)) from exc
    else:
        raise HTTPException(status_code=400, detail="Unknown engine")

    final = apply_adjustments(upscaled, req.adjustments)

    ext = ".jpg" if asset.info.format in ("JPEG", "JPG") else ".png"
    result = store.save_result(asset.asset_id, final, ext=ext)

    elapsed_ms = int((time.perf_counter() - started) * 1000)

    return UpscaleResult(
        asset_id=asset.asset_id,
        result_id=result.result_id,
        before=asset.info,
        after=result.info,
        preview_url=f"/api/file/result/{result.result_id}",
        download_url=f"/api/file/result/{result.result_id}?download=true",
        engine_used=req.engine,
        processing_ms=elapsed_ms,
    )
