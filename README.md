# LumeNote

LumeNote is a modern, AI-ready note-taking application designed for seamless PDF management and note organization. (Note: AI summarization features have been removed for this version).

## Features
- **PDF Management**: Upload, view, and manage PDF documents.
- **Note Taking**: Rich markdown editor for creating notes alongside your PDFs.
- **Organization**: Group notes into Books for better structure.
- **Secure**: User authentication with JWT and Google OAuth support.
- **Modern UI**: Built with React, Tailwind CSS, and Shadcn/UI.

## Tech Stack
- **Backend**: FastAPI (Python), PostgreSQL, Redis.
- **Frontend**: React (Vite), TypeScript, Tailwind CSS.
- **DevOps**: Docker & Docker Compose.

## quick Start (Docker)

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd lumenote
    ```

2.  **Environment Setup**:
    Copy `.env.example` to `.env` in the `backend` directory.
    ```bash
    cp backend/.env.example backend/.env
    ```
    *Note: Update `backend/.env` with your Google OAuth credentials if needed.*

3.  **Run with Docker Compose**:
    ```bash
    docker-compose up --build
    ```
    - Frontend: `http://localhost:5173`
    - Backend API: `http://localhost:8000`
    - API Docs: `http://localhost:8000/docs`

## Local Development

### Backend
1.  Navigate to `backend`: `cd backend`
2.  Create virtual env: `python -m venv venv` & `source venv/bin/activate`
3.  Install deps: `pip install -r requirements.txt`
4.  Run DB (verify correct settings in `.env`): `docker-compose up -d db redis`
5.  Start server: `uvicorn app.main:app --reload`

### Frontend
1.  Navigate to `frontend`: `cd frontend`
2.  Install deps: `npm install`
3.  Start server: `npm run dev`

## Testing
Run the full end-to-end test suite:
```bash
python backend/scripts/e2e_full_flow.py
```
