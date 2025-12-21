"""Note CRUD and PDF upload endpoints."""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from app.db.database import get_db
from app.core.dependencies import get_current_user, get_storage_provider
from app.models.user import User
from app.models.note import Note, NoteStatus, NoteType
from app.repositories.note_repository import NoteRepository
from app.repositories.book_repository import BookRepository
from app.schemas.note import NoteCreate, NoteRead, NoteUpdate, NoteReorder, NoteUploadResponse
from app.services.storage.base import StorageProvider
from app.utils.fractional_indexing import generate_key_between

router = APIRouter(prefix="/notes", tags=["Notes"])

@router.post("/", response_model=NoteRead)
async def create_note(
    note: NoteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new manual note."""
    repo = NoteRepository(db)
    
    # Verify book ownership if book_id provided
    if note.book_id:
        book_repo = BookRepository(db)
        book = await book_repo.get_by_owner(current_user.id, note.book_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
    
    return await repo.create(note.model_dump(), current_user.id)

@router.get("/", response_model=List[NoteRead])
async def list_notes(
    book_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List notes, optionally filtered by book."""
    repo = NoteRepository(db)
    
    if book_id:
        return await repo.get_by_book(current_user.id, book_id, skip, limit)
    
    return await repo.get_all_by_owner(current_user.id, skip, limit)

@router.get("/{note_id}", response_model=NoteRead)
async def get_note(
    note_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific note."""
    repo = NoteRepository(db)
    note = await repo.get_by_owner(current_user.id, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.patch("/{note_id}", response_model=NoteRead)
async def update_note(
    note_id: int,
    updates: NoteUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a note's content."""
    repo = NoteRepository(db)
    note = await repo.get_by_owner(current_user.id, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    return await repo.update(note, updates.model_dump(exclude_unset=True))

@router.post("/{note_id}/reorder", response_model=NoteRead)
async def reorder_note(
    note_id: int,
    reorder: NoteReorder,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Reorder a note with optimistic locking.
    Returns 409 Conflict if note was modified by another user.
    """
    repo = NoteRepository(db)
    return await repo.reorder(
        note_id, 
        current_user.id, 
        reorder.new_order_index, 
        reorder.expected_version
    )

@router.delete("/{note_id}")
async def delete_note(
    note_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    storage: StorageProvider = Depends(get_storage_provider)
):
    """Delete a note AND its source PDF file from storage."""
    repo = NoteRepository(db)
    note = await repo.get_by_owner(current_user.id, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    # Delete PDF from storage if exists
    if note.pdf_source_url:
        try:
            await storage.delete(note.pdf_source_url)
        except Exception as e:
            # Log but don't fail - note deletion is more important
            import logging
            logging.warning(f"Failed to delete PDF {note.pdf_source_url}: {e}")
    
    await repo.delete(note)
    return {"status": "ok", "message": "Note and PDF deleted"}


@router.post("/upload", response_model=NoteUploadResponse)
async def upload_pdf(
    file: UploadFile = File(...),
    book_id: Optional[int] = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    storage: StorageProvider = Depends(get_storage_provider)
):
    """
    Upload a PDF for storage.
    Note: AI summarization has been disabled.
    """
    from app.core.config import get_settings
    settings = get_settings()
    
    # Validate file type
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # Validate file size (read file content to check size)
    content = await file.read()
    file_size_mb = len(content) / (1024 * 1024)
    if file_size_mb > settings.PDF_MAX_SIZE_MB:
        raise HTTPException(
            status_code=400, 
            detail=f"PDF file too large ({file_size_mb:.1f}MB). Maximum allowed: {settings.PDF_MAX_SIZE_MB}MB"
        )
    # Reset file position for upload
    await file.seek(0)
    
    # Verify book ownership if provided
    if book_id:
        book_repo = BookRepository(db)
        book = await book_repo.get_by_owner(current_user.id, book_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
    
    # Check storage configuration
    if not storage.is_configured():
        raise HTTPException(
            status_code=503, 
            detail="Storage service not configured"
        )
    
    # Upload file to storage
    try:
        pdf_url = await storage.upload(file)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload file: {str(e)}")
    
    # Create note
    repo = NoteRepository(db)
    order_index = generate_key_between(None, None)  # Will be first item
    
    note = await repo.create({
        "title": file.filename.replace('.pdf', '').replace('-', ' ').replace('_', ' '),
        "type": NoteType.SUMMARY.value,
        "status": NoteStatus.READY.value,
        "order_index": order_index,
        "pdf_source_url": pdf_url,
        "book_id": book_id,
        "content": ""  # Empty
    }, current_user.id)
    
    return NoteUploadResponse(
        note_id=note.id,
        status="ready",
        message="PDF uploaded successfully."
    )


