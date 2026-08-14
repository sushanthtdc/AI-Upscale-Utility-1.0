from __future__ import annotations

from fastapi import APIRouter, HTTPException, UploadFile

from app.core.config import settings
from app.models.schemas import UploadedAsset, UploadResponse
from app.services.storage import store

router = APIRouter(prefix="/api", tags=["upload"])


@router.post("/upload", response_model=UploadResponse)
async def upload_images(files: list[UploadFile]) -> UploadResponse:
    if not files:
        raise HTTPException(status_code=400, detail="No files were uploaded")

    assets: list[UploadedAsset] = []
    for f in files:
        ext = ("." + f.filename.rsplit(".", 1)[-1].lower()) if f.filename and "." in f.filename else ""
        if ext not in settings.allowed_extensions:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {f.filename}")

        data = await f.read()
        if len(data) > settings.max_upload_mb * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"{f.filename} exceeds {settings.max_upload_mb}MB limit")

        asset = store.save_upload(f.filename or "upload", data)
        assets.append(
            UploadedAsset(
                asset_id=asset.asset_id,
                filename=asset.original_filename,
                info=asset.info,
                preview_url=f"/api/file/original/{asset.asset_id}",
            )
        )

    return UploadResponse(assets=assets)
