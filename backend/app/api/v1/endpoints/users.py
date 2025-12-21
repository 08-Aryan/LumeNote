"""User profile and settings endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timedelta

from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.core.security import verify_password, get_password_hash
from app.models.user import User
from app.schemas.user import UserRead, UserUpdate, PasswordChange
from app.repositories.user_repository import UserRepository

router = APIRouter(prefix="/users", tags=["Users"])

PASSWORD_CHANGE_COOLDOWN = timedelta(hours=24)

@router.get("/me", response_model=UserRead)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user's profile."""
    return current_user

@router.patch("/me", response_model=UserRead)
async def update_profile(
    updates: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update user profile (email, profile picture)."""
    repo = UserRepository(db)
    
    if updates.email and updates.email != current_user.email:
        existing = await repo.get_by_email(updates.email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use"
            )
        current_user.email = updates.email
    
    if updates.profile_picture is not None:
        current_user.profile_picture = updates.profile_picture
    
    if updates.full_name is not None:
        current_user.full_name = updates.full_name
    
    await repo.update(current_user)
    return current_user

@router.post("/change-password")
async def change_password(
    password_data: PasswordChange,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Change password with security checks.
    - Requires current password verification
    - Enforces 24-hour cooldown between changes
    """
    # Verify old password
    if not current_user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot change password for OAuth accounts"
        )
    
    if not verify_password(password_data.old_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password"
        )
    
    # Check cooldown
    if current_user.password_changed_at:
        time_since_change = datetime.utcnow() - current_user.password_changed_at
        if time_since_change < PASSWORD_CHANGE_COOLDOWN:
            remaining = PASSWORD_CHANGE_COOLDOWN - time_since_change
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Password change cooldown active. Try again in {int(remaining.total_seconds() / 3600)} hours."
            )
    
    # Update password
    current_user.hashed_password = get_password_hash(password_data.new_password)
    current_user.password_changed_at = datetime.utcnow()
    
    repo = UserRepository(db)
    await repo.update(current_user)
    
    return {"status": "ok", "message": "Password updated successfully"}

@router.post("/check-in")
async def daily_check_in(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Daily check-in endpoint for streak tracking.
    Should be called once per day by the frontend.
    Returns current streak status.
    """
    from app.services.streak_service import update_user_streak, is_first_login_today
    
    was_first_today = is_first_login_today(current_user)
    current_streak = await update_user_streak(current_user, db)
    
    return {
        "status": "ok",
        "checked_in": was_first_today,
        "current_streak": current_streak,
        "max_streak": current_user.max_streak
    }

@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_me(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete current user account permanently."""
    repo = UserRepository(db)
    # Assuming delete method exists on repository base
    await repo.delete(current_user)
    return
