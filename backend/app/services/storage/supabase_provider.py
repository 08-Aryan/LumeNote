from app.services.storage.base import StorageProvider
from app.core.config import get_settings
from fastapi import UploadFile
from typing import Optional
import httpx
import uuid

class SupabaseProvider(StorageProvider):
    """Supabase Storage provider implementation."""
    
    def __init__(self):
        self.settings = get_settings()
        self._configured = bool(self.settings.SUPABASE_URL and self.settings.SUPABASE_KEY)
        
        if self._configured:
            self.base_url = self.settings.SUPABASE_URL.rstrip("/")
            self.api_key = self.settings.SUPABASE_KEY
            self.bucket = "lumenote-files"
    
    def is_configured(self) -> bool:
        return self._configured
    
    async def upload(self, file: UploadFile, folder: str = "pdfs") -> str:
        """Upload file to Supabase Storage."""
        if not self._configured:
            raise RuntimeError("Supabase storage not configured")
        
        # Generate unique filename
        ext = file.filename.split(".")[-1] if "." in file.filename else "pdf"
        unique_name = f"{folder}/{uuid.uuid4()}.{ext}"
        
        content = await file.read()
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/storage/v1/object/{self.bucket}/{unique_name}",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "apikey": self.api_key,
                    "Content-Type": file.content_type or "application/pdf",
                },
                content=content
            )
            response.raise_for_status()
        
        # Return public URL
        return f"{self.base_url}/storage/v1/object/public/{self.bucket}/{unique_name}"
    
    async def delete(self, file_url: str) -> bool:
        """Delete file from Supabase Storage."""
        if not self._configured:
            return False
        
        # Extract path from URL
        path = file_url.split(f"/{self.bucket}/")[-1]
        
        async with httpx.AsyncClient() as client:
            response = await client.delete(
                f"{self.base_url}/storage/v1/object/{self.bucket}/{path}",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "apikey": self.api_key,
                }
            )
            return response.status_code == 200
    
    async def get_file_bytes(self, file_url: str) -> Optional[bytes]:
        """Download file content from Supabase."""
        async with httpx.AsyncClient() as client:
            response = await client.get(file_url)
            if response.status_code == 200:
                return response.content
            return None
