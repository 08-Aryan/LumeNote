import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_create_and_list_books(client: AsyncClient):
    """Test creating and listing books."""
    # Register/Login first to get cookie
    await client.post(
        "/api/v1/auth/register",
        json={"email": "bookuser@test.com", "password": "password123"}
    )
    login_res = await client.post(
        "/api/v1/auth/login",
        data={"username": "bookuser@test.com", "password": "password123"}
    )
    
    # Create Book
    res = await client.post(
        "/api/v1/books/",
        json={"title": "My First Book"},
        cookies=login_res.cookies
    )
    assert res.status_code == 200
    book = res.json()
    assert book["title"] == "My First Book"
    assert "id" in book
    
    # List Books
    res = await client.get("/api/v1/books/", cookies=login_res.cookies)
    assert res.status_code == 200
    books = res.json()
    assert len(books) >= 1
    assert any(b["id"] == book["id"] for b in books)

@pytest.mark.asyncio
async def test_create_book_unauthorized(client: AsyncClient):
    """Test creating book without login."""
    res = await client.post(
        "/api/v1/books/",
        json={"title": "Secret Book"}
    )
    assert res.status_code == 401
