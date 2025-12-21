import os
import shutil
import tempfile
from fastapi import UploadFile
from app.services.storage.base import StorageProvider
from app.core.config import get_settings

class LocalProvider(StorageProvider):
    """Local file system storage provider with PDF compression."""
    
    def __init__(self):
        self.settings = get_settings()
        self.upload_dir = os.path.join(os.getcwd(), "uploads")
        if not os.path.exists(self.upload_dir):
            os.makedirs(self.upload_dir)
        self._configured = True

    def is_configured(self) -> bool:
        return self._configured

    async def upload(self, file: UploadFile, folder: str = "pdfs") -> str:
        """Upload and optionally compress PDF file to local directory."""
        folder_path = os.path.join(self.upload_dir, folder)
        if not os.path.exists(folder_path):
            os.makedirs(folder_path)
        
        # Read file content
        content = await file.read()
        await file.seek(0)
        
        file_path = os.path.join(folder_path, file.filename)
        
        # Try to compress PDF if it's a PDF file
        if file.filename.lower().endswith('.pdf'):
            compressed = self._compress_pdf(content)
            if compressed:
                content = compressed
        
        # Save file (compressed or original)
        with open(file_path, "wb") as f:
            f.write(content)
            
        return f"local://{folder}/{file.filename}"
    
    def _compress_pdf(self, pdf_bytes: bytes) -> bytes:
        """Compress PDF using PyMuPDF's garbage collection and deflate."""
        try:
            import fitz  # PyMuPDF
            
            # Create temp file for input
            with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp_in:
                tmp_in.write(pdf_bytes)
                tmp_in_path = tmp_in.name
            
            try:
                # Open and save with compression
                doc = fitz.open(tmp_in_path)
                
                # Create output temp file
                with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp_out:
                    tmp_out_path = tmp_out.name
                
                # Save with garbage collection and deflate compression
                doc.save(
                    tmp_out_path,
                    garbage=4,  # Maximum garbage collection
                    deflate=True,  # Use deflate compression
                    clean=True,  # Clean content streams
                )
                doc.close()
                
                # Read compressed file
                with open(tmp_out_path, "rb") as f:
                    compressed = f.read()
                
                # Only use compressed if it's actually smaller
                if len(compressed) < len(pdf_bytes):
                    return compressed
                return pdf_bytes
                
            finally:
                # Cleanup temp files
                if os.path.exists(tmp_in_path):
                    os.unlink(tmp_in_path)
                if os.path.exists(tmp_out_path):
                    os.unlink(tmp_out_path)
                    
        except Exception:
            # If compression fails, return original
            return pdf_bytes

    async def get_file_bytes(self, file_url: str) -> bytes:
        """Retrieve file bytes."""
        if not file_url.startswith("local://"):
            raise ValueError("Invalid local URL")
        
        rel_path = file_url.replace("local://", "")
        file_path = os.path.join(self.upload_dir, rel_path)
        
        if not os.path.exists(file_path):
            return None
            
        with open(file_path, "rb") as f:
            return f.read()

    async def delete(self, file_url: str) -> bool:
        """Delete local file."""
        if not file_url.startswith("local://"):
            return False
            
        rel_path = file_url.replace("local://", "")
        file_path = os.path.join(self.upload_dir, rel_path)
        
        if os.path.exists(file_path):
            os.remove(file_path)
            return True
        return False

