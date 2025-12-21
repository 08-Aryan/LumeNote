from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class BookBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="Book title")

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    title: Optional[str] = None

class BookRead(BookBase):
    id: int
    owner_id: int
    created_at: datetime
    
    model_config = {"from_attributes": True}

class BookWithNotes(BookRead):
    notes: List["NoteRead"] = []

# Avoid circular import
from app.schemas.note import NoteRead
BookWithNotes.model_rebuild()
