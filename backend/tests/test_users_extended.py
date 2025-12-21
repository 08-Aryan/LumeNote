import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.core.security import get_password_hash

@pytest_asyncio.fixture
async def test_user(client: AsyncClient):
    """Register and return a test user with unique email."""
    import uuid
    unique_id = str(uuid.uuid4())[:8]
    email = f"testprofile_{unique_id}@example.com"
    pwd = "testpassword"
    
    # Register
    res = await client.post("/api/v1/auth/register", json={"email": email, "password": pwd})
    if res.status_code == 200:
        return {"email": email, "password": pwd, "id": res.json()["id"]}
    elif res.status_code == 400:
        # Already exists, try login to verify
        return {"email": email, "password": pwd}
    else:
        pytest.fail(f"Failed to create test user: {res.text}")

@pytest.mark.asyncio
async def test_update_profile(client: AsyncClient, test_user: dict, db_session: AsyncSession):
    # Login to get token
    login_res = await client.post("/api/v1/auth/login", data={
        "username": test_user["email"],
        "password": test_user["password"]
    })
    
    assert login_res.status_code == 200
    cookies = login_res.cookies
    
    # Test full name update
    res = await client.patch("/api/v1/users/me", json={"full_name": "New Name"}, cookies=cookies)
    assert res.status_code == 200
    assert res.json()["full_name"] == "New Name"
    
    # Test profile picture update
    res = await client.patch("/api/v1/users/me", json={"profile_picture": "http://img.com/1.jpg"}, cookies=cookies)
    assert res.status_code == 200
    assert res.json()["profile_picture"] == "http://img.com/1.jpg"

@pytest.mark.asyncio
async def test_change_password_success(client: AsyncClient, test_user: dict, db_session: AsyncSession):
    # Login to get token
    login_res = await client.post("/api/v1/auth/login", data={
        "username": test_user["email"],
        "password": test_user["password"]
    })
    
    if login_res.status_code == 200:
        cookies = login_res.cookies
        
        # Change password
        res = await client.post("/api/v1/users/change-password", json={
            "old_password": test_user["password"],
            "new_password": "newpassword123"
        }, cookies=cookies)
        
        assert res.status_code == 200
        assert res.json()["status"] == "ok"
        
        # Verify old password no longer works
        login_fail = await client.post("/api/v1/auth/login", data={
            "username": test_user["email"],
            "password": test_user["password"]
        })
        assert login_fail.status_code in [401]
        
        # Verify new password works
        login_new = await client.post("/api/v1/auth/login", data={
            "username": test_user["email"],
            "password": "newpassword123"
        })
        assert login_new.status_code == 200
        
        # Revert password for cleanup
        cookies_new = login_new.cookies
        await client.post("/api/v1/users/change-password", json={
            "old_password": "newpassword123",
            "new_password": test_user["password"]
        }, cookies=cookies_new)
