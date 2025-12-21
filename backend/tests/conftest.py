import asyncio
import pytest
import pytest_asyncio
from typing import AsyncGenerator, Generator
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool

from app.main import app
from app.db.database import Base, get_db
from app.core.config import get_settings

# Use a test database or override
settings = get_settings()
# For simplicity in this environment, we'll use the same DB but different tables or transaction rollback
# Ideally: DATABASE_URL_TEST = "postgresql+asyncpg://postgres:postgres@localhost:5454/lumenote_test"

# Create async engine for tests
test_engine = create_async_engine(
    settings.DATABASE_URL,
    poolclass=NullPool,
)

TestingSessionLocal = sessionmaker(
    test_engine, class_=AsyncSession, expire_on_commit=False
)

@pytest_asyncio.fixture(scope="session")
def event_loop() -> Generator:
    """Create an instance of the default event loop for each test session."""
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()

@pytest_asyncio.fixture(scope="session", autouse=True)
async def setup_db():
    """Create tables before tests and drop them after."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Optional: ensure clean state or drop tables
    # async with test_engine.begin() as conn:
    #     await conn.run_sync(Base.metadata.drop_all)

@pytest_asyncio.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    """Return a database session for a test."""
    async with TestingSessionLocal() as session:
        yield session
        # Rollback is handled by asyncpg usually if transaction context, 
        # but here we might dirty the DB. 
        # For a real app, use a transaction rollback per test or separate DB.
        # Since we are running locally, we will just commit/rollback as needed in tests.
        await session.rollback()

@pytest_asyncio.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Return an API client with DB override."""
    
    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    
    # Using ASGITransport for direct app testing without running server
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test"
    ) as c:
        yield c
    
    app.dependency_overrides.clear()
