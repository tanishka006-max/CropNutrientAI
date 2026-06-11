"""
CropNutrientAI – FastAPI Application Entry Point
Configures middleware, routers, lifespan events, and the health-check endpoint.
"""
from __future__ import annotations  # ← MUST be first

from dotenv import load_dotenv
load_dotenv()                        # ← loads .env file

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.api.routes import predict
from app.core.config import get_settings
from app.core.logger import get_logger
from app.model.inference import get_model, is_model_loaded
from app.schemas.response_schema import HealthCheckResponse

settings = get_settings()
logger = get_logger(__name__)


# ── Rate limiter ───────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)


# ── Lifespan: warm the model on startup ───────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("=== CropNutrientAI API starting up ===")
    get_model()
    logger.info("Model warm-up complete.  Inference engine ready.")
    yield
    logger.info("=== CropNutrientAI API shutting down ===")


# ── Application factory ────────────────────────────────────────────────────────
def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description=(
            "CNN-based crop nutrient deficiency detection API.  "
            "Classifies leaf images into N / P / K / Fe / Zn deficiency "
            "categories or Healthy using a fine-tuned ResNet50 model."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    if not settings.DEBUG:
        app.add_middleware(HTTPSRedirectMiddleware)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )

    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    app.include_router(predict.router, prefix=settings.API_V1_PREFIX)

    @app.get(
        "/health",
        response_model=HealthCheckResponse,
        summary="API liveness check",
        tags=["Meta"],
    )
    async def health() -> HealthCheckResponse:
        return HealthCheckResponse(
            status="ok",
            version=settings.APP_VERSION,
            model_loaded=is_model_loaded(),
        )

    return app


app = create_app()