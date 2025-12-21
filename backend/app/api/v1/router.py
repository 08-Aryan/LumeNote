"""API v1 Router - Aggregates all endpoint routers."""
from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, books, notes, page_notes

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(books.router)
api_router.include_router(notes.router)
api_router.include_router(page_notes.router)
