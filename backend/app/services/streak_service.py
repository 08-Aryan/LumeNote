"""Streak calculation service."""
from datetime import datetime, date, timedelta, timezone
from app.models.user import User
from sqlalchemy.ext.asyncio import AsyncSession

async def update_user_streak(user: User, db: AsyncSession) -> int:
    """
    Update user's streak based on login time.
    
    Logic:
    - If today == last_login + 1 day: increment streak
    - If today > last_login + 1 day: reset to 1
    - If today == last_login (same day): no change
    
    Returns:
        Updated current streak value
    """
    # Create naive UTC datetime for DB compatibility (users table uses TIMESTAMP without timezone)
    now_aware = datetime.now(timezone.utc)
    now = now_aware.replace(tzinfo=None)
    today = now.date()
    
    # Check for annual reset (January 1st)
    if today.month == 1 and today.day == 1:
        if user.current_streak > user.max_streak:
            user.max_streak = user.current_streak
        user.current_streak = 0
        user.last_login_at = now
        await db.commit()
        return 0
    
    # Calculate streak
    if user.last_login_at is None:
        # First login ever
        user.current_streak = 1
    else:
        last_login_date = user.last_login_at.date()
        
        if last_login_date == today:
            # Same day login, no change
            pass
        elif last_login_date == today - timedelta(days=1):
            # Consecutive day, increment streak
            user.current_streak += 1
        else:
            # Streak broken, reset
            if user.current_streak > user.max_streak:
                user.max_streak = user.current_streak
            user.current_streak = 1
    
    # Update max streak if current exceeds it
    if user.current_streak > user.max_streak:
        user.max_streak = user.current_streak
    
    user.last_login_at = now
    await db.commit()
    
    return user.current_streak

def is_first_login_today(user: User) -> bool:
    """Check if user has logged in today for the first time (for streak UI)."""
    if user.last_login_at is None:
        return True
    
    today = datetime.now(timezone.utc).date()
    # last_login_at is naive UTC from DB
    return user.last_login_at.date() != today
