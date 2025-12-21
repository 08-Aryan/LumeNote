from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PageNoteBase(BaseModel):
    page_number: int
    content: str

class PageNoteCreate(PageNoteBase):
    pass

class PageNoteUpdate(BaseModel):
    content: str  # Only content is updatable

class PageNoteRead(PageNoteBase):
    id: int
    note_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
