from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import get_settings

settings = get_settings()

engine = create_async_engine(settings.DATABASE_URL, echo=False)

AsyncSessionLocal = sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

Base = declarative_base()

async def get_db():
    """Dependency to get database session."""
    async with AsyncSessionLocal() as session:
        yield session

async def init_db():
    """Initialize database tables."""
    # Import models to register them with Base.metadata
    import app.models.user
    import app.models.book
    import app.models.note
    import app.models.page_note
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
