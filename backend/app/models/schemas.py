"""Pydantic request/response schemas shared by the API routers."""
from __future__ import annotations

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class ImageInfo(BaseModel):
    width: int
    height: int
    size_bytes: int
    format: str


class UploadedAsset(BaseModel):
    asset_id: str
    filename: str
    info: ImageInfo
    preview_url: str


class UploadResponse(BaseModel):
    assets: list[UploadedAsset]


class EngineType(str, Enum):
    python = "python"   # local OpenCV DNN super-resolution, no API key
    ai = "ai"            # generic remote REST API, requires user-supplied key


class DnnModel(str, Enum):
    fsrcnn = "fsrcnn"
    edsr = "edsr"
    lapsrn = "lapsrn"
    espcn = "espcn"


class Adjustments(BaseModel):
    """Sliders exposed in the right-hand panel. All 0-100 unless noted."""

    sharpness: int = Field(default=0, ge=0, le=100)
    detail: int = Field(default=0, ge=0, le=100)
    denoise: int = Field(default=0, ge=0, le=100)
    contrast: int = Field(default=0, ge=-100, le=100)
    saturation: int = Field(default=0, ge=-100, le=100)


class AiEngineConfig(BaseModel):
    """User-supplied configuration for the generic AI upscaling endpoint."""

    endpoint: str = Field(..., description="Full URL of the AI upscaling REST endpoint")
    api_key: str = Field(..., description="Bearer/API key for the endpoint")
    model: Optional[str] = Field(default=None, description="Optional model name/id the endpoint expects")
    auth_header: str = Field(default="Authorization", description="Header name used to send the key")
    auth_scheme: str = Field(default="Bearer", description="Prefix before the key, e.g. 'Bearer'. Empty for none")
    scale: int = Field(default=4, ge=2, le=8)


class PythonEngineConfig(BaseModel):
    model: DnnModel = DnnModel.fsrcnn
    scale: int = Field(default=4, ge=2, le=4)


class UpscaleRequest(BaseModel):
    asset_id: str
    engine: EngineType
    adjustments: Adjustments = Adjustments()
    python_config: Optional[PythonEngineConfig] = None
    ai_config: Optional[AiEngineConfig] = None


class UpscaleResult(BaseModel):
    asset_id: str
    result_id: str
    before: ImageInfo
    after: ImageInfo
    preview_url: str
    download_url: str
    engine_used: EngineType
    processing_ms: int


class ErrorResponse(BaseModel):
    detail: str
