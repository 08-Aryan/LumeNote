"""Base repository with generic CRUD operations."""
from typing import TypeVar, Generic, Type, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from app.db.database import Base

ModelType = TypeVar("ModelType", bound=Base)

class BaseRepository(Generic[ModelType]):
    """Generic CRUD repository."""
    
    def __init__(self, model: Type[ModelType], db: AsyncSession):
        self.model = model
        self.db = db
    
    async def get(self, id: int) -> Optional[ModelType]:
        """Get single record by ID."""
        result = await self.db.execute(
            select(self.model).filter(self.model.id == id)
        )
        return result.scalars().first()
    
    async def get_by_owner(self, owner_id: int, id: int) -> Optional[ModelType]:
        """Get single record by ID, filtered by owner."""
        result = await self.db.execute(
            select(self.model).filter(
                self.model.id == id,
                self.model.owner_id == owner_id
            )
        )
        return result.scalars().first()
    
    async def get_all_by_owner(
        self, 
        owner_id: int, 
        skip: int = 0, 
        limit: int = 100
    ) -> List[ModelType]:
        """Get all records for an owner with pagination."""
        result = await self.db.execute(
            select(self.model)
            .filter(self.model.owner_id == owner_id)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()
    
    async def create(self, obj_in: dict, owner_id: int) -> ModelType:
        """Create a new record."""
        db_obj = self.model(**obj_in, owner_id=owner_id)
        self.db.add(db_obj)
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj
    
    async def update(self, db_obj: ModelType, obj_in: dict) -> ModelType:
        """Update an existing record."""
        for field, value in obj_in.items():
            if value is not None:
                setattr(db_obj, field, value)
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj
    
    async def delete(self, db_obj: ModelType) -> bool:
        """Delete a record."""
        await self.db.delete(db_obj)
        await self.db.commit()
        return True
