from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class NoteType(str, Enum):
    SUMMARY = "SUMMARY"
    MANUAL = "MANUAL"

class NoteStatus(str, Enum):
    PROCESSING = "PROCESSING"
    READY = "READY"
    FAILED = "FAILED"

class NoteBase(BaseModel):
    title: Optional[str] = None
    type: NoteType = NoteType.MANUAL
    content: Optional[str] = None
    order_index: str
    book_id: Optional[int] = None

class NoteCreate(NoteBase):
    pass

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    order_index: Optional[str] = None
    book_id: Optional[int] = None

class NoteReorder(BaseModel):
    new_order_index: str
    expected_version: int

class NoteRead(NoteBase):
    id: int
    owner_id: int
    status: NoteStatus = NoteStatus.READY
    pdf_source_url: Optional[str] = None
    version: int = 1
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}

class NoteUploadResponse(BaseModel):
    note_id: int
    status: str
    message: str
