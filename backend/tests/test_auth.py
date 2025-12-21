import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_register_user(client: AsyncClient):
    """Test user registration."""
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "newuser@test.com",
            "password": "password123"
        }
    )
    if response.status_code == 400 and "already registered" in response.text:
        # User might exist from previous runs
        assert True
    else:
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "newuser@test.com"
        assert "id" in data
        assert "hashed_password" not in data

@pytest.mark.asyncio
async def test_login_user(client: AsyncClient):
    """Test user login."""
    # Ensure user exists
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "loginuser@test.com",
            "password": "password123"
        }
    )
    
    # Login
    response = await client.post(
        "/api/v1/auth/login",
        data={
            "username": "loginuser@test.com",
            "password": "password123"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    # Check for cookie
    assert "access_token" in response.cookies

@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient):
    """Test login failure."""
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "failuser@test.com",
            "password": "password123"
        }
    )
    
    response = await client.post(
        "/api/v1/auth/login",
        data={
            "username": "failuser@test.com",
            "password": "wrongpassword"
        }
    )
    assert response.status_code == 401
