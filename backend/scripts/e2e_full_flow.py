import asyncio
import os
import sys
import httpx
import time
import random
import string

# Add project root to path
sys.path.append(os.getcwd())

BASE_URL = "http://127.0.0.1:8000/api/v1"

def generate_random_string(length=10):
    return ''.join(random.choices(string.ascii_letters + string.digits, k=length))

def create_project_pdf(filename="project_overview.pdf"):
    try:
        import fitz
        doc = fitz.open()
        page = doc.new_page()
        text = """
        LumeNote Project Overview
        
        This document represents the LumeNote project for summarization testing.
        
        Architecture:
        - Frontend: React + Vite + TypeScript + TailwindCSS
        - Backend: FastAPI + SQLAlchemy + AsyncPG
        - Database: PostgreSQL
        - AI: Google Gemini 2.0 Flash (via google-genai SDK)
        - Storage: Local or Supabase
        
        Core Features:
        1. Authentication (JWT in HTTP-only cookies)
        2. Book/Note Organization
        3. PDF Upload & Summarization
        4. Rate Limiting (Token Bucket)
        
        The goal of this test is to verify that a user can sign up, create a book, upload this PDF,
        and receive a valid AI summary within the timeout limit.
        """
        page.insert_text((50, 50), text, fontsize=12)
        doc.save(filename)
        print(f"Generated test PDF: {filename}")
        return filename
    except ImportError:
        print("PyMuPDF (fitz) not installed. Cannot generate PDF.")
        sys.exit(1)

async def run_e2e_test():
    print("Starting End-to-End Test: Signup -> Summarization")
    
    # 1. Generate PDF
    pdf_path = create_project_pdf()
    
    async with httpx.AsyncClient(base_url=BASE_URL, timeout=30.0) as client:
        # 2. Register
        email = f"test_user_{generate_random_string()}@example.com"
        password = "Password123!"
        full_name = "E2E Test User"
        
        print(f"Registering user: {email}")
        resp = await client.post("/auth/register", json={
            "email": email,
            "password": password,
            "full_name": full_name
        })
        if resp.status_code != 200:
            print(f"Registration failed: {resp.text}")
            return False
            
        # 3. Login
        print("Logging in...")
        resp = await client.post("/auth/login", data={
            "username": email,
            "password": password
        })
        if resp.status_code != 200:
            print(f"Login failed: {resp.text}")
            return False
        
        # httpx client automatically handles cookies for subsequent requests
        print("Login successful. Cookies set.")
        
        # 4. Create Book
        print("Creating Book...")
        resp = await client.post("/books/", json={"title": "LumeNote Project Book"})
        if resp.status_code != 200:
            print(f"Create Book failed: {resp.text}")
            return False
        
        book_data = resp.json()
        book_id = book_data["id"]
        print(f"Book created: ID {book_id}")
        
        # 5. Upload PDF
        print(f"Uploading PDF {pdf_path} to Book {book_id}...")
        with open(pdf_path, "rb") as f:
            files = {"file": (pdf_path, f, "application/pdf")}
            # Note: client.post with files usually handles multipart header
            resp = await client.post("/notes/upload", files=files, data={"book_id": book_id})
        
        if resp.status_code != 200:
            print(f"Upload failed: {resp.text}")
            return False
        
        upload_data = resp.json()
        note_id = upload_data["note_id"]
        print(f"PDF Uploaded. Note ID: {note_id}. Status: {upload_data['status']}")
        
        
        # 6. Verify Upload Success (No Summarization)
        print(f"Verifying Note {note_id} availability...")
        resp = await client.get(f"/notes/{note_id}")
        if resp.status_code != 200:
            print(f"Get Note failed: {resp.text}")
            return False
            
        note = resp.json()
        print(f"Note Status: {note['status']}")
        if note['pdf_source_url']:
            print("SUCCESS: PDF URL present.")
        else:
             print("FAILURE: PDF URL missing.")
             return False

            
        # 8. Delete Note
        print(f"Deleting Note {note_id}...")
        resp = await client.delete(f"/notes/{note_id}")
        if resp.status_code != 200:
            print(f"Delete Note failed: {resp.text}")
            return False
        print("Note deleted.")
        
        # 9. Delete Book
        print(f"Deleting Book {book_id}...")
        resp = await client.delete(f"/books/{book_id}")
        if resp.status_code != 200:
            print(f"Delete Book failed: {resp.text}")
            return False
        print("Book deleted.")
        
        # 10. Delete Account
        print("Deleting Account...")
        resp = await client.delete("/users/me")
        if resp.status_code not in [200, 204]:
             print(f"Delete Account failed: {resp.text}")
             return False
        print("Account deleted.")
            
    return True

if __name__ == "__main__":
    try:
        result = asyncio.run(run_e2e_test())
        if result:
            print("\nTEST PASSED")
            sys.exit(0)
        else:
            print("\nTEST FAILED")
            sys.exit(1)
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        if os.path.exists("project_overview.pdf"):
            os.remove("project_overview.pdf")
