# LumeNote

LumeNote is a modern, AI-ready note-taking application designed for seamless PDF management and note organization.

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

## Getting Started (Docker)

The recommended way to run LumeNote locally is using Docker Compose. This ensures all services (Frontend, Backend, Database, Redis) are configured correctly.

### Prerequisites
- [Docker & Docker Compose](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

### Installation & Run

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd lumenote
    ```

2.  **Environment Setup**:
    Create a `.env` file in the `backend` directory. You can copy the example:
    ```bash
    cp backend/.env.example backend/.env
    ```
    *Open `backend/.env` and update configuration if needed (e.g., Google OAuth credentials).*

3.  **Start the Application**:
    Build and start the services:
    ```bash
    docker-compose up --build
    ```

    This command will:
    - Build the Backend and Frontend images.
    - Start PostgreSQL and Redis containers.
    - Start the Backend API and Frontend Dev Server.

### Accessing the App

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:8000](http://localhost:8000)
- **API Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Stopping the App
To stop the application and remove containers:
```bash
docker-compose down
```
To stop and remove volumes (database data):
```bash
docker-compose down -v
```

## Manual Local Development (Optional)

If you prefer to run services manually without Docker, follow these steps.

### Backend
1.  Navigate to `backend`: `cd backend`
2.  Create virtual env: `python -m venv venv` & `source venv/bin/activate`
3.  Install deps: `pip install -r requirements.txt`
4.  Ensure PostgreSQL and Redis are running locally.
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
