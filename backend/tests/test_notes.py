import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_create_note(client: AsyncClient):
    """Test creating a note in a book."""
    # Setup User & Book
    await client.post(
        "/api/v1/auth/register",
        json={"email": "noteuser@test.com", "password": "password123"}
    )
    login_res = await client.post(
        "/api/v1/auth/login",
        data={"username": "noteuser@test.com", "password": "password123"}
    )
    
    book_res = await client.post(
        "/api/v1/books/",
        json={"title": "Note Book"},
        cookies=login_res.cookies
    )
    book_id = book_res.json()["id"]
    
    # Create Note
    res = await client.post(
        "/api/v1/notes/",
        json={
            "book_id": book_id,
            "title": "Chapter 1",
            "content": "# Hello World",
            "order_index": "a0"
        },
        cookies=login_res.cookies
    )
    assert res.status_code == 200
    note = res.json()
    assert note["title"] == "Chapter 1"
    assert note["content"] == "# Hello World"
    assert note["book_id"] == book_id
    
    # Get Note
    res = await client.get(f"/api/v1/notes/{note['id']}", cookies=login_res.cookies)
    assert res.status_code == 200
    assert res.json()["id"] == note["id"]
