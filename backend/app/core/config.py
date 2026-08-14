"""Application configuration.

All settings are overridable via environment variables (or a .env file in
the backend/ directory) so the service behaves the same in dev and in a
production container.
"""
from __future__ import annotations

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="UPSCALE_", extra="ignore")

    # General
    app_name: str = "Image Upscale Studio API"
    environment: str = "production"
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # Storage
    storage_dir: Path = BACKEND_ROOT / "storage"
    upload_dir: Path = BACKEND_ROOT / "storage" / "uploads"
    results_dir: Path = BACKEND_ROOT / "storage" / "results"
    models_dir: Path = BACKEND_ROOT / "storage" / "models"

    # Upload limits
    max_upload_mb: int = 60
    allowed_extensions: tuple[str, ...] = (".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff", ".tif")

    # Python (local) engine
    default_dnn_model: str = "fsrcnn"  # fsrcnn | edsr | lapsrn | espcn
    default_dnn_scale: int = 4

    # AI (remote, generic REST) engine
    ai_request_timeout_seconds: int = 120

    def ensure_dirs(self) -> None:
        for d in (self.storage_dir, self.upload_dir, self.results_dir, self.models_dir):
            d.mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_dirs()
