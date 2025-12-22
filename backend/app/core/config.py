from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Literal

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    

    # External Services - Storage
    STORAGE_PROVIDER: Literal["supabase", "s3", "local"] = "supabase"
    SUPABASE_URL: str | None = None
    SUPABASE_KEY: str | None = None
    AWS_ACCESS_KEY_ID: str | None = None
    AWS_SECRET_ACCESS_KEY: str | None = None
    AWS_S3_BUCKET: str | None = None
    
    # PDF Processing Limits
    PDF_MAX_PAGES: int = 12  # Limit pages to process
    PDF_MAX_SIZE_MB: int = 10  # Maximum file size in MB
    
    # OAuth
    GOOGLE_CLIENT_ID: str | None = None
    GOOGLE_CLIENT_SECRET: str | None = None
    
    # Redis
    REDIS_URL: str = "redis://redis:6379/0"
    
    # Environment
    ENVIRONMENT: Literal["development", "production", "test"] = "development"

    model_config = {"env_file": ".env", "extra": "ignore"}

@lru_cache()
def get_settings() -> Settings:
    return Settings()
