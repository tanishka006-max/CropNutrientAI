# CropNutrientAI – Production Dockerfile
# PORT-002: Containerised for deployment on AWS SageMaker, GCP, Azure, or on-premise.
#
# Multi-stage build:
#   Stage 1 (builder) – install Python deps into a virtual-env.
#   Stage 2 (runtime) – copy only the venv and application code; minimal image.

# ── Stage 1: dependency builder ───────────────────────────────────────────────
FROM python:3.11-slim AS builder

WORKDIR /build

# System packages needed to compile native extensions
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Create an isolated virtual environment
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt .
RUN pip install --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# ── Stage 2: runtime image ────────────────────────────────────────────────────
FROM python:3.11-slim AS runtime

# Non-root user for security (principle of least privilege)
RUN groupadd -r cropai && useradd -r -g cropai cropai

# Runtime system libraries required by OpenCV and TensorFlow
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy virtualenv from builder
COPY --from=builder /opt/venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

WORKDIR /app

# Copy application source only (no training scripts in the inference image)
COPY app/ ./app/
COPY saved_models/ ./saved_models/

# Ownership
RUN chown -R cropai:cropai /app

USER cropai

# Expose the FastAPI / Uvicorn port
EXPOSE 8080

# Health check – used by SageMaker and ECS for container readiness (REL-002)
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8080/health')"

# Launch Uvicorn with 4 workers for throughput (PR-002)
CMD ["uvicorn", "app.api.main:app", \
     "--host", "0.0.0.0", \
     "--port", "8080", \
     "--workers", "4", \
     "--log-level", "info"]