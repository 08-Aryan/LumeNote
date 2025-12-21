from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.book import Book

class BookRepository(BaseRepository[Book]):
    """Repository for Book-specific operations."""
    
    def __init__(self, db: AsyncSession):
        super().__init__(Book, db)
