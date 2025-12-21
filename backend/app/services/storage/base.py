from abc import ABC, abstractmethod
from fastapi import UploadFile
from typing import Optional

class StorageProvider(ABC):
    """Abstract base class for file storage providers."""
    
    @abstractmethod
    async def upload(self, file: UploadFile, folder: str = "pdfs") -> str:
        """
        Upload a file and return its public URL.
        
        Args:
            file: The uploaded file
            folder: Optional folder/bucket prefix
            
        Returns:
            Public URL of the uploaded file
        """
        pass
    
    @abstractmethod
    async def delete(self, file_url: str) -> bool:
        """
        Delete a file by its URL.
        
        Args:
            file_url: The URL of the file to delete
            
        Returns:
            True if deletion was successful
        """
        pass
    
    @abstractmethod
    async def get_file_bytes(self, file_url: str) -> Optional[bytes]:
        """
        Download file content as bytes.
        
        Args:
            file_url: The URL of the file
            
        Returns:
            File content as bytes, or None if not found
        """
        pass
    
    @abstractmethod
    def is_configured(self) -> bool:
        """Check if the provider is properly configured."""
        pass
