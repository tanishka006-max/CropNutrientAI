"""
CropNutrientAI - Application Configuration
Centralises all environment-specific settings using Pydantic BaseSettings.
"""

from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "CropNutrientAI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    # Model
    MODEL_PATH: str = "saved_models/best_model.h5"
    MODEL_INPUT_SIZE: int = 64
    MODEL_NUM_CLASSES: int = 6
    IMAGENET_MEAN: list = [0.485, 0.456, 0.406]
    IMAGENET_STD: list = [0.229, 0.224, 0.225]
    SECONDARY_PREDICTION_THRESHOLD: float = 0.20

    # Image validation
    MAX_IMAGE_SIZE_BYTES: int = 10 * 1024 * 1024
    MIN_IMAGE_DIMENSION: int = 50
    ALLOWED_MIME_TYPES: list = ["image/jpeg", "image/png"]

    # Storage
    AWS_S3_BUCKET: str = "cropnutrientai-images"
    AWS_REGION: str = "ap-south-1"
    HEATMAP_URL_EXPIRY_SECONDS: int = 3600

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://user:password@localhost:5432/cropnutrientai"

    # Security
    SECRET_KEY: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_HOURS: int = 24
    BCRYPT_WORK_FACTOR: int = 12

    # Rate limiting
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 60

    # Grad-CAM
    GRADCAM_LAYER_NAME: str = "conv5_block3_out"
    GRADCAM_COLORMAP: int = 2

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache
def get_settings() -> Settings:
    """Return a cached singleton of the application settings."""
    return Settings()