from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.services.storage import store

router = APIRouter(prefix="/api/file", tags=["files"])


@router.get("/original/{asset_id}")
async def get_original(asset_id: str) -> FileResponse:
    asset = store.get_asset(asset_id)
    if asset is None:
        raise HTTPException(status_code=404, detail="Asset not found")
    return FileResponse(asset.path)


@router.get("/result/{result_id}")
async def get_result(result_id: str, download: bool = False) -> FileResponse:
    result = store.get_result(result_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Result not found")
    filename = f"upscaled-{result.result_id}{result.path.suffix}" if download else None
    return FileResponse(result.path, filename=filename)
