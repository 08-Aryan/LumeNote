"""LumeNote API - Main Application Entry Point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.db import init_db  # This import also registers models
from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = get_settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler - runs on startup/shutdown."""
    logger.info("Starting LumeNote API...")
    
    # Startup: Create database tables
    await init_db()
    logger.info("Database initialized")
    
    yield
    
    # Shutdown: cleanup if needed
    logger.info("Shutting down LumeNote API...")

app = FastAPI(
    title="LumeNote API",
    description="AI-powered note-taking app that transforms PDFs into organized Books and Chapters",
    version="2.1.0",
    lifespan=lifespan
)

# CORS Configuration - MUST be added BEFORE exception handlers
# so that error responses also get CORS headers
allowed_origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]

if settings.ENVIRONMENT == "production":
    # Use CORS_ORIGINS env var, split by comma
    import os
    cors_origins_str = os.getenv("CORS_ORIGINS", "")
    if cors_origins_str:
        allowed_origins = [origin.strip() for origin in cors_origins_str.split(",") if origin.strip()]
    else:
        # Fallback/Default for production if not set (avoid open access)
        allowed_origins = []

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,  # Required for HTTP-only cookies
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
    expose_headers=["X-Total-Count"],  # For pagination headers
)

# Mount static files for local uploads
from fastapi.staticfiles import StaticFiles
import os
uploads_dir = os.path.join(os.getcwd(), "uploads")
if not os.path.exists(uploads_dir):
    os.makedirs(uploads_dir)
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Register global exception handlers AFTER CORS middleware
register_exception_handlers(app)

# Include API v1 router
app.include_router(api_router)

@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to LumeNote API",
        "version": "2.1.0",
        "docs": "/docs",
        "environment": settings.ENVIRONMENT
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for Docker/K8s probes."""
    return {"status": "ok", "service": "lumenote-api"}
