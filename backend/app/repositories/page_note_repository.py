from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.page_note import PageNote

class PageNoteRepository:
    """Repository for PageNote operations."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.model = PageNote

    async def create(self, obj_in: dict) -> PageNote:
        """Create a new page note."""
        db_obj = self.model(**obj_in)
        self.db.add(db_obj)
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj

    async def get_by_note(self, note_id: int) -> List[PageNote]:
        """Get all page notes for a parent note, ordered by page number."""
        result = await self.db.execute(
            select(self.model)
            .filter(self.model.note_id == note_id)
            .order_by(self.model.page_number)
        )
        return result.scalars().all()

    async def get(self, id: int) -> PageNote:
        """Get single page note by ID."""
        result = await self.db.execute(
            select(self.model).filter(self.model.id == id)
        )
        return result.scalars().first()

    async def update(self, db_obj: PageNote, obj_in: dict) -> PageNote:
        """Update an existing page note."""
        for field, value in obj_in.items():
            if value is not None:
                setattr(db_obj, field, value)
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj

    async def delete(self, db_obj: PageNote) -> bool:
        """Delete a page note."""
        await self.db.delete(db_obj)
        await self.db.commit()
        return True
