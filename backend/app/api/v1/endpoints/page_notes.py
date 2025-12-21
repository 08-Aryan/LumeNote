from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.page_note import PageNoteCreate, PageNoteRead, PageNoteUpdate
from app.repositories.page_note_repository import PageNoteRepository
from app.repositories.note_repository import NoteRepository

router = APIRouter(tags=["Page Notes"])

@router.post("/notes/{note_id}/pages", response_model=PageNoteRead)
async def create_page_note(
    note_id: int,
    page_note: PageNoteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a note for a specific page."""
    # Verify parent note exists and belongs to user
    note_repo = NoteRepository(db)
    note = await note_repo.get_by_owner(current_user.id, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Parent note not found")

    repo = PageNoteRepository(db)
    return await repo.create({
        **page_note.model_dump(),
        "note_id": note_id
    })

@router.get("/notes/{note_id}/pages", response_model=List[PageNoteRead])
async def list_page_notes(
    note_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all page notes for a PDF note."""
    # Verify parent note exists and belongs to user
    note_repo = NoteRepository(db)
    note = await note_repo.get_by_owner(current_user.id, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Parent note not found")

    repo = PageNoteRepository(db)
    return await repo.get_by_note(note_id)

@router.patch("/notes/{note_id}/pages/{page_note_id}", response_model=PageNoteRead)
async def update_page_note(
    note_id: int,
    page_note_id: int,
    updates: PageNoteUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a page note."""
    # Verify parent note ownership
    note_repo = NoteRepository(db)
    note = await note_repo.get_by_owner(current_user.id, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Parent note not found")

    repo = PageNoteRepository(db)
    page_note = await repo.get(page_note_id)
    if not page_note or page_note.note_id != note_id:
        raise HTTPException(status_code=404, detail="Page note not found")
    
    return await repo.update(page_note, updates.model_dump(exclude_unset=True))

@router.delete("/notes/{note_id}/pages/{page_note_id}")
async def delete_page_note(
    note_id: int,
    page_note_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a page note."""
    # Verify parent note ownership
    note_repo = NoteRepository(db)
    note = await note_repo.get_by_owner(current_user.id, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Parent note not found")

    repo = PageNoteRepository(db)
    page_note = await repo.get(page_note_id)
    if not page_note or page_note.note_id != note_id:
        raise HTTPException(status_code=404, detail="Page note not found")
    
    await repo.delete(page_note)
    return {"status": "ok", "message": "Page note deleted"}
