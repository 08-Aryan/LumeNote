from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base
import enum

class NoteType(str, enum.Enum):
    SUMMARY = "SUMMARY"
    MANUAL = "MANUAL"

class NoteStatus(str, enum.Enum):
    PROCESSING = "PROCESSING"
    READY = "READY"
    FAILED = "FAILED"

class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=True)
    
    title = Column(String, nullable=True)
    type = Column(String, default=NoteType.MANUAL.value)
    status = Column(String, default=NoteStatus.READY.value)  # For async processing
    content = Column(Text, nullable=True)  # Markdown content or AI JSON
    order_index = Column(String, nullable=False)  # Fractional indexing
    
    pdf_source_url = Column(String, nullable=True)
    
    # Optimistic locking for concurrency
    version = Column(Integer, default=1, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    owner = relationship("User", back_populates="notes")
    book = relationship("Book", back_populates="notes")
