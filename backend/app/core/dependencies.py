from fastapi import Depends, HTTPException, status, Cookie, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.database import get_db
from app.core.config import get_settings
from app.core.security import decode_access_token
from app.models.user import User

from app.services.storage.base import StorageProvider
from app.services.storage.supabase_provider import SupabaseProvider

settings = get_settings()

async def get_current_user(
    request: Request,
    access_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Get current authenticated user from HTTP-only cookie.
    Falls back to Authorization header for API clients.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    token = access_token
    
    # Fallback to Authorization header if cookie not present
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
    
    if not token:
        raise credentials_exception
    
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    
    email: str = payload.get("sub")
    if email is None:
        raise credentials_exception
    
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    if user is None:
        raise credentials_exception
    
    return user



def get_storage_provider() -> StorageProvider:
    """Dependency injection for storage provider. Swap by changing config."""
    if settings.STORAGE_PROVIDER == "supabase":
        return SupabaseProvider()
    elif settings.STORAGE_PROVIDER == "local":
        from app.services.storage.local_provider import LocalProvider
        return LocalProvider()
    # elif settings.STORAGE_PROVIDER == "s3":
    #     return S3Provider()
    return SupabaseProvider()
