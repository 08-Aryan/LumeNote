import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_reorder_notes(client: AsyncClient):
    """Test note reordering logic."""
    # Setup
    await client.post("/api/v1/auth/register", json={"email": "reorder@t.com", "password": "p"})
    res = await client.post("/api/v1/auth/login", data={"username": "reorder@t.com", "password": "p"})
    
    book = await client.post("/api/v1/books/", json={"title": "Reorder Book"}, cookies=res.cookies)
    book_id = book.json()["id"]
    
    # Create 3 notes
    n1 = await client.post("/api/v1/notes/", json={"book_id": book_id, "title": "N1", "content": "C1", "order_index": "a0"}, cookies=res.cookies)
    n2 = await client.post("/api/v1/notes/", json={"book_id": book_id, "title": "N2", "content": "C2", "order_index": "a1"}, cookies=res.cookies)
    n3 = await client.post("/api/v1/notes/", json={"book_id": book_id, "title": "N3", "content": "C3", "order_index": "a2"}, cookies=res.cookies)
    
    n1_id = n1.json()["id"]
    
    # Reorder N1 to be after N2 (between N2 and N3, or just new index)
    # The API expects "new_order_index".
    new_index = "a1.5" # Lexicographically between a1 and a2
    
    update_res = await client.post(f"/api/v1/notes/{n1_id}/reorder", json={
        "new_order_index": new_index,
        "expected_version": 1 # Optimistic locking, usually starts at 1? Check Note model defaults.
    }, cookies=res.cookies)
    
    # Check response or status
    # If version mismatch, it might return 409. We need to know initial version.
    # Note model usually defaults version to 1.
    
    if update_res.status_code == 409:
        # Maybe version was 0 or something else?
        # Let's check note detail first
        get_n1 = await client.get(f"/api/v1/notes/{n1_id}", cookies=res.cookies)
        version = get_n1.json().get("version", 1)
        
        update_res = await client.post(f"/api/v1/notes/{n1_id}/reorder", json={
            "new_order_index": new_index,
            "expected_version": version
        }, cookies=res.cookies)

    assert update_res.status_code == 200
    assert update_res.json()["order_index"] == new_index

@pytest.mark.asyncio
async def test_update_note_permission_denied(client: AsyncClient):
    """Test that User B cannot update User A's note."""
    # User A
    await client.post("/api/v1/auth/register", json={"email": "ua@t.com", "password": "p"})
    res_a = await client.post("/api/v1/auth/login", data={"username": "ua@t.com", "password": "p"})
    book = await client.post("/api/v1/books/", json={"title": "UA Book"}, cookies=res_a.cookies)
    book_id = book.json()["id"]
    note = await client.post("/api/v1/notes/", json={"book_id": book_id, "title": "UA Note", "content": "C", "order_index": "a0"}, cookies=res_a.cookies)
    note_id = note.json()["id"]
    
    # User B
    await client.post("/api/v1/auth/register", json={"email": "ub@t.com", "password": "p"})
    res_b = await client.post("/api/v1/auth/login", data={"username": "ub@t.com", "password": "p"})
    
    # Attempt update
    update_res = await client.patch(f"/api/v1/notes/{note_id}", json={"content": "Hacked"}, cookies=res_b.cookies)
    assert update_res.status_code == 404 # Not found (good) or 403
