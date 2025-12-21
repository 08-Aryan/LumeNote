"""Book CRUD endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.repositories.book_repository import BookRepository
from app.schemas.book import BookCreate, BookRead, BookUpdate

router = APIRouter(prefix="/books", tags=["Books"])

@router.post("/", response_model=BookRead)
async def create_book(
    book: BookCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new book."""
    repo = BookRepository(db)
    return await repo.create(book.model_dump(), current_user.id)

@router.get("/", response_model=List[BookRead])
async def list_books(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all books for current user."""
    repo = BookRepository(db)
    return await repo.get_all_by_owner(current_user.id, skip, limit)

@router.get("/{book_id}", response_model=BookRead)
async def get_book(
    book_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific book by ID."""
    repo = BookRepository(db)
    book = await repo.get_by_owner(current_user.id, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book

@router.patch("/{book_id}", response_model=BookRead)
async def update_book(
    book_id: int,
    updates: BookUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a book."""
    repo = BookRepository(db)
    book = await repo.get_by_owner(current_user.id, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    return await repo.update(book, updates.model_dump(exclude_unset=True))

@router.delete("/{book_id}")
async def delete_book(
    book_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a book and all its notes."""
    repo = BookRepository(db)
    book = await repo.get_by_owner(current_user.id, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    await repo.delete(book)
    return {"status": "ok", "message": "Book deleted"}
