from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.models.user import User

from app.repositories.base import BaseRepository

class UserRepository(BaseRepository[User]):
    """Repository for User-specific operations."""
    
    def __init__(self, db: AsyncSession):
        super().__init__(User, db)
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email (case-insensitive)."""
        result = await self.db.execute(
            select(User).filter(func.lower(User.email) == email.lower())
        )
        return result.scalars().first()
    
    async def get_by_id(self, user_id: int) -> Optional[User]:
        """Get user by ID."""
        result = await self.db.execute(
            select(User).filter(User.id == user_id)
        )
        return result.scalars().first()
    
    async def create(self, email: str, hashed_password: str, full_name: Optional[str] = None) -> User:
        """Create a new user with password."""
        user = User(email=email, hashed_password=hashed_password, full_name=full_name)
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user
    
    async def create_oauth_user(self, email: str, profile_picture: str | None = None, full_name: Optional[str] = None) -> User:
        """Create a new OAuth user (no password)."""
        user = User(email=email, profile_picture=profile_picture, hashed_password=None, full_name=full_name)
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user
    
    async def update_profile(self, user: User, updates: dict) -> User:
        """Update user profile fields."""
        for key, value in updates.items():
            if hasattr(user, key):
                setattr(user, key, value)
        await self.db.commit()
        await self.db.refresh(user)
        return user
    
    async def update(self, user: User) -> User:
        """Update user."""
        await self.db.commit()
        await self.db.refresh(user)
        return user
