import asyncio
import os
import sys

# Add project root to path
sys.path.append(os.getcwd())

from app.core.config import get_settings
from app.services.ai.gemini_provider import GeminiProvider
from app.services.lume_service import LumeService

async def main():
    pdf_path = "test_summary_gen.pdf"
    
    try:
        import fitz
        print("Generating test PDF...")
        doc = fitz.open()
        page = doc.new_page()
        # Add enough text to make it worth summarizing, but simple enough to be fast
        text = """
        LumeNote is an AI-powered note-taking application designed to help users organize their thoughts and study materials efficiently.
        
        Key Features:
        1. PDF Summarization: Upload PDF documents and get structured summaries automatically.
        2. Markdown Support: Write notes using rich markdown syntax.
        3. Organization: Group notes into books for better structure.
        4. AI Integration: Uses advanced LLMs like Gemini for understanding content.
        
        The application is built with a React frontend and a FastAPI backend. It emphasizes a clean, modern user interface and robust backend verification.
        Rate limiting is implemented to ensure fair usage and prevent abuse of the AI APIs.
        """
        page.insert_text((50, 72), text)
        doc.save(pdf_path)
        print(f"PDF generated at {pdf_path}")
    except ImportError:
        print("PyMuPDF (fitz) not found, cannot generate PDF reliably. Aborting.")
        return

    try:
        settings = get_settings()
        if not settings.GEMINI_API_KEY:
            print("GEMINI_API_KEY not found in settings!")
            return

        print("Initializing AI Provider...")
        # Note provider handles its own config loading usually, but we pass key explicitly if needed or rely on env
        ai_provider = GeminiProvider()
        
        print("Initializing LumeService...")
        service = LumeService(ai_provider=ai_provider)
        
        print("Starting summarization (this calls the remote AI API)...")
        title, content_json, warnings = await service.process_file_for_note(pdf_path)
        
        print("\n--- Summary Result ---")
        print(f"Title: {title}")
        print(f"Warnings: {warnings}")
        print(f"Content (JSON len): {len(content_json)}")
        print("Content Preview:", content_json[:200])
        
        if title:
             print("\nSUCCESS: Summarization completed successfully.")
        else:
             print("\nFAILURE: Returned empty title.")

    except Exception as e:
        print(f"\nERROR during verification: {e}")
        import traceback
        traceback.print_exc()
    finally:
        if os.path.exists(pdf_path):
            os.remove(pdf_path)
            print("Cleaned up test file.")

if __name__ == "__main__":
    asyncio.run(main())
