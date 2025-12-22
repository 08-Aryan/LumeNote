from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    full_name: Optional[str] = None
    password: str = Field(..., min_length=1)

class UserLogin(UserBase):
    password: str

class UserRead(UserBase):
    id: int
    full_name: Optional[str] = None
    profile_picture: Optional[str] = None
    current_streak: int = 0
    max_streak: int = 0
    last_login_at: Optional[datetime] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    profile_picture: Optional[str] = None

class PasswordChange(BaseModel):
    old_password: str
    new_password: str
