# Core module exports
# Note: dependencies is NOT exported here to avoid circular imports
# Import directly from app.core.dependencies when needed
from app.core.config import get_settings, Settings
from app.core.security import verify_password, get_password_hash, create_access_token
