from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.repositories.base import BaseRepository
from app.models.note import Note
from fastapi import HTTPException

class NoteRepository(BaseRepository[Note]):
    """Repository for Note-specific operations."""
    
    def __init__(self, db: AsyncSession):
        super().__init__(Note, db)
    
    async def get_by_book(
        self, 
        owner_id: int, 
        book_id: int, 
        skip: int = 0, 
        limit: int = 100
    ) -> List[Note]:
        """Get all notes for a specific book, ordered by order_index."""
        result = await self.db.execute(
            select(Note)
            .filter(
                Note.owner_id == owner_id,
                Note.book_id == book_id
            )
            .order_by(Note.order_index)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()
    
    async def reorder(
        self, 
        note_id: int, 
        owner_id: int,
        new_order_index: str, 
        expected_version: int
    ) -> Note:
        """
        Reorder a note with optimistic locking.
        Raises HTTPException 409 on version conflict.
        """
        note = await self.get_by_owner(owner_id, note_id)
        if not note:
            raise HTTPException(status_code=404, detail="Note not found")
        
        if note.version != expected_version:
            raise HTTPException(
                status_code=409, 
                detail="Conflict: Note was modified by another user. Please refresh."
            )
        
        note.order_index = new_order_index
        note.version += 1
        await self.db.commit()
        await self.db.refresh(note)
        return note
