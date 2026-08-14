from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import files, upload, upscale

logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Backend for Image Upscale Studio: multi-file upload, "
    "local OpenCV super-resolution, and generic AI-API upscaling.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(upscale.router)
app.include_router(files.router)


@app.get("/api/health")
async def health() -> dict:
    return {"status": "ok", "environment": settings.environment}
